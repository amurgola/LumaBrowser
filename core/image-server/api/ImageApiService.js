const FileMutationQueue = require('../../shell/FileMutationQueue');
const ImageDimensions = require('../../shared/content/ImageDimensions');
const EditFrames = require('../EditFrames');
const EditModelChoice = require('../../llm-server/chat/bridge/tools/media/EditModelChoice');
const EditOutpaint = require('../../llm-server/chat/bridge/tools/media/EditOutpaint');
const ImageEditPlanner = require('../../llm-server/chat/bridge/tools/media/ImageEditPlanner');
const ImageTuneLayer = require('../router/ImageTuneLayer');
const ImageApiInputs = require('./ImageApiInputs');
const ImageEditNotes = require('./ImageEditNotes');
const ImageRenderCall = require('./ImageRenderCall');

class ImageApiService {
  static QUEUE_KEY = 'image-api';
  static NOT_READY = 'The image server is not available in this LumaBrowser. Open Image Setup to install the image runtime and a model.';
  static REFUSED = 400;
  static UNAVAILABLE = 503;
  static MASK_ID = 'mask';

  constructor({ getRouter, getImageService, inputs = new ImageApiInputs(), queue = new FileMutationQueue(), now = Date.now }) {
    this._getRouter = getRouter;
    this._getImageService = getImageService;
    this._inputs = inputs;
    this._queue = queue;
    this._now = now;
  }

  async generate(input = {}, { signal = null } = {}) {
    const deadline = this._now() + ImageApiInputs.timeoutMs(input);
    const job = await this._generateJob(input || {});
    if (job.error) return ImageApiService._refusal(job);
    return this._queue.run(ImageApiService.QUEUE_KEY, () => this._renderGenerations(job, deadline, signal));
  }

  async edit(input = {}, { signal = null } = {}) {
    const deadline = this._now() + ImageApiInputs.timeoutMs(input);
    const job = await this._editJob(input || {});
    if (job.error) return ImageApiService._refusal(job);
    return this._queue.run(ImageApiService.QUEUE_KEY, () => this._renderEdit(job, deadline, signal));
  }

  async models() {
    const svc = this._getImageService();
    if (!svc || typeof svc.listInstalledModels !== 'function') return ImageApiService._refusal({ error: ImageApiService.NOT_READY, status: ImageApiService.UNAVAILABLE });
    const rows = (await svc.listInstalledModels()) || [];
    const defaults = svc.getDefaults ? svc.getDefaults() || {} : {};
    const choice = await EditModelChoice.resolve(this._getRouter(), null);
    return {
      success: true,
      enabled: typeof svc.isEnabled === 'function' ? !!svc.isEnabled() : true,
      models: ImageApiService._modelList(rows),
      defaults: { generate: defaults.modelId || null, edit: defaults.editModelId || null },
      editRoute: { mode: ImageEditPlanner.modeOf(choice), model: choice.editModelId || (choice.unifiedGenEdit ? defaults.modelId : null) || null },
      remote: { generate: ImageApiService._isRemote(svc, 'image-generate'), edit: ImageApiService._isRemote(svc, 'image-edit') },
    };
  }

  async _generateJob(input) {
    const router = this._getRouter();
    if (!router) return { error: ImageApiService.NOT_READY, status: ImageApiService.UNAVAILABLE };
    const prompt = ImageApiInputs.prompt(input, 'image_generate');
    const settings = ImageApiInputs.settings(input);
    const size = ImageApiInputs.size(input);
    const count = ImageApiInputs.count(input);
    const problem = [prompt, settings, size, count].find((part) => part.error);
    if (problem) return { error: problem.error, status: ImageApiService.REFUSED };
    const model = await this._installedModel(input.model, 'generate');
    if (model.error) return model;
    const canvas = size.aspect ? await this._aspectSize(router, size.aspect, model.id) : size;
    const request = { prompt: prompt.prompt, ...(model.id ? { modelRef: model.id } : {}), ...canvas, ...ImageApiService._settingsOver(settings), slot: 'generate' };
    return { router, request, count: count.count };
  }

  async _editJob(input) {
    const router = this._getRouter();
    if (!router) return { error: ImageApiService.NOT_READY, status: ImageApiService.UNAVAILABLE };
    const prompt = ImageApiInputs.prompt(input, 'image_edit');
    const settings = ImageApiInputs.settings(input);
    const options = ImageApiService._editOptions(input);
    const problem = [prompt, settings, options].find((part) => part.error);
    if (problem) return { error: problem.error, status: ImageApiService.REFUSED };
    const pictures = await this._editPictures(input);
    if (pictures.error) return { error: pictures.error, status: ImageApiService.REFUSED };
    const model = await this._installedModel(input.model, 'edit');
    if (model.error) return model;
    const plan = await ImageEditPlanner.plan({
      router,
      prompt: prompt.prompt,
      source: pictures.source.base64,
      params: options,
      picks: model.id ? { edit: model.id } : null,
      region: pictures.mask ? { id: ImageApiService.MASK_ID, mask: pictures.mask.base64, width: pictures.mask.width, height: pictures.mask.height, note: '', coverage: null } : null,
      references: (max) => ({ refs: pictures.refs.slice(0, max), dropped: Math.max(0, pictures.refs.length - max) }),
    });
    if (plan.error) return { error: plan.error, status: ImageApiService.REFUSED };
    return { router, plan, request: { ...ImageEditPlanner.request(plan, null), ...ImageApiService._settingsOver(settings) } };
  }

  async _editPictures(input) {
    const source = await this._inputs.picture(input, 'image');
    if (source.missing) return { error: 'image_edit requires the picture to edit as "image" (base64 or a data URL) or "imagePath" (a local file).' };
    if (source.error) return source;
    const mask = await this._inputs.picture(input, 'mask');
    if (mask.error) return mask;
    const references = await this._inputs.references(input);
    if (references.error) return references;
    return { source, mask: mask.missing ? null : mask, refs: references.refs };
  }

  async _installedModel(raw, kind) {
    const id = typeof raw === 'string' ? raw.trim() : '';
    if (!id) return { id: null };
    const svc = this._getImageService();
    const rows = svc && typeof svc.listInstalledModels === 'function' ? (await svc.listInstalledModels(kind)) || [] : [];
    if (rows.some((row) => row.id === id)) return { id };
    const known = rows.map((row) => row.id).join(', ') || 'none';
    const can = kind === 'edit' ? 'edit-capable' : 'generation';
    return { error: `"${id}" is not an installed ${can} image model. Installed ${can} models: ${known}. image_models lists them all.`, status: ImageApiService.REFUSED };
  }

  async _aspectSize(router, aspect, modelId) {
    const svc = this._getImageService();
    const id = modelId || (svc && svc.getDefaults ? (svc.getDefaults() || {}).modelId : null) || null;
    let sizes = null;
    try { sizes = id && router.getFrameSizes ? await router.getFrameSizes(id) : null; } catch (_) { sizes = null; }
    const frame = EditFrames.resolveFrame({ frame: aspect, native: sizes && sizes.native, grid: sizes && sizes.grid });
    return { width: frame.width, height: frame.height };
  }

  async _renderGenerations(job, deadline, signal) {
    const images = [];
    let last = null;
    let ms = 0;
    for (let index = 0; index < job.count; index += 1) {
      const request = { ...job.request, seed: job.request.seed + index };
      const call = await ImageRenderCall.run({ router: job.router, request, tool: 'image_generate', deadline, signal, now: this._now });
      if (call.error) return images.length ? ImageApiService._partial(job, images, last, ms, call.error) : { success: false, error: call.error, status: call.status };
      images.push(ImageApiService._image(call.result.images[0], request.seed));
      last = call.result;
      ms += call.ms;
    }
    return ImageApiService._reply({ tool: 'image_generate', result: last, images, ms, notes: [] });
  }

  async _renderEdit(job, deadline, signal) {
    const call = await ImageRenderCall.run({ router: job.router, request: job.request, tool: 'image_edit', deadline, signal, now: this._now });
    if (call.error) return { success: false, error: call.error, status: call.status };
    const finished = ImageEditPlanner.finish(call.result.images[0], job.plan);
    return {
      ...ImageApiService._reply({ tool: 'image_edit', result: call.result, images: [ImageApiService._image(finished, job.request.seed)], ms: call.ms, notes: ImageEditNotes.of(job.plan, finished) }),
      mode: ImageEditPlanner.modeOf(job.plan.choice),
    };
  }

  static _editOptions(input) {
    const frame = typeof input.frame === 'string' ? input.frame.trim().toLowerCase() : '';
    if (frame && !EditFrames.NAMES.includes(frame)) return { error: `"frame" must be one of ${EditFrames.NAMES.join(', ')}.` };
    const anchor = typeof input.anchor === 'string' ? input.anchor.trim().toLowerCase() : '';
    if (anchor && !EditOutpaint.ANCHORS.includes(anchor)) return { error: `"anchor" must be one of ${EditOutpaint.ANCHORS.join(', ')}.` };
    const strength = input.strength == null ? undefined : Number(input.strength);
    if (strength !== undefined && !(strength >= 0 && strength <= 1)) return { error: '"strength" must be a number from 0 to 1.' };
    return { frame: frame || undefined, anchor: anchor || undefined, strength, keepUnchanged: input.keepUnchanged === false ? false : undefined };
  }

  static _settingsOver({ settings, explicit }) {
    return { ...settings, ...(explicit.length ? { [ImageTuneLayer.EXPLICIT_MARKER]: explicit } : {}) };
  }

  static _image(image, requestedSeed) {
    const seed = image && Number.isFinite(image.seed) && image.seed >= 0 ? image.seed : requestedSeed;
    const bytes = Buffer.isBuffer(image.bytes) ? image.bytes : (image.b64 ? Buffer.from(image.b64, 'base64') : null);
    const dims = (!image.width || !image.height) && bytes ? ImageDimensions.read(bytes) : null;
    return {
      base64: bytes ? bytes.toString('base64') : null,
      mime: image.mime || 'image/png',
      width: image.width || (dims && dims.width) || null,
      height: image.height || (dims && dims.height) || null,
      seed,
    };
  }

  static _reply({ tool, result, images, ms, notes }) {
    return { success: true, tool, model: (result && result.modelId) || null, images, settings: (result && result.settings) || {}, ms, notes, saved: null };
  }

  static _partial(job, images, last, ms, error) {
    return ImageApiService._reply({ tool: 'image_generate', result: last, images, ms, notes: [`stopped after ${images.length} of ${job.count} pictures: ${error}`] });
  }

  static _modelList(rows) {
    const byId = new Map();
    for (const row of rows) {
      if (!row || !row.id || row.kind === 'video') continue;
      const entry = byId.get(row.id) || { id: row.id, label: row.label || row.id, generate: false, edit: false, defaultFor: [] };
      entry[row.kind] = true;
      if (row.current) entry.defaultFor.push(row.kind);
      byId.set(row.id, entry);
    }
    return [...byId.values()];
  }

  static _isRemote(svc, role) {
    try {
      const server = svc.getActiveServer ? svc.getActiveServer(role) : null;
      return !!(server && server.location === 'remote');
    } catch (_) {
      return false;
    }
  }

  static _refusal({ error, status }) {
    return { success: false, error, status: status || ImageApiService.REFUSED };
  }
}

module.exports = ImageApiService;
