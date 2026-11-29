const ImageModelsScanner = require('../ImageModelsScanner');
const ImageTuneFields = require('../models/ImageTuneFields');
const ImageFamilyScaffold = require('../router/ImageFamilyScaffold');
const ImageRequestPlanner = require('../router/ImageRequestPlanner');
const VideoRequestPlanner = require('../video/VideoRequestPlanner');

class ImageModelTuneView {
  constructor({ imageServerService, scanner = new ImageModelsScanner() }) {
    this._svc = imageServerService;
    this._scanner = scanner;
  }

  async view(modelId) {
    const model = await this._find(modelId);
    const kind = model.kind === 'video' ? 'video' : (model.kind === 'edit' ? 'edit' : 'generate');
    const recipe = ImageModelTuneView._recipe(model, kind);
    return {
      modelId: model.id,
      label: this._label(model),
      kind,
      defaults: ImageModelTuneView._inherited(recipe, kind),
      overrides: this._svc.getModelTune(model.id),
      options: { samplers: ImageTuneFields.SAMPLERS, schedulers: ImageTuneFields.SCHEDULERS },
      fixedSchedule: Array.isArray(recipe.fixedSigmas) || Array.isArray(recipe.sigmaNodes),
      unavailable: model.vaeTiling === false ? ['vaeTiling'] : [],
    };
  }

  async save(modelId, overrides) {
    await this._find(modelId);
    this._svc.setModelTune(modelId, overrides);
    return this.view(modelId);
  }

  async _find(modelId) {
    if (!modelId) throw new Error('modelId is required.');
    const scan = await this._scanner.scan(this._svc.getModelsDirConfig().effectivePath);
    const model = (scan.models || []).find((m) => m.id === modelId);
    if (!model) throw new Error(`Model "${modelId}" not found.`);
    return model;
  }

  _label(model) {
    const name = typeof this._svc.resolveModelDisplayName === 'function' ? this._svc.resolveModelDisplayName(model.id) : '';
    return name || model.label || model.id;
  }

  static _recipe(model, kind) {
    return kind === 'video' ? { ...(model.defaults || {}) } : ImageFamilyScaffold.merge(model);
  }

  static _inherited(recipe, kind) {
    const fallback = kind === 'video' ? VideoRequestPlanner.DEFAULTS : ImageRequestPlanner.DEFAULTS;
    const pick = (field) => (recipe[field] !== undefined && recipe[field] !== null && recipe[field] !== '' ? recipe[field] : (fallback[field] ?? null));
    return {
      steps: pick('steps'),
      cfgScale: pick('cfgScale'),
      sampler: pick('sampler'),
      scheduler: pick('scheduler'),
      flowShift: kind === 'video' ? pick('flowShift') : null,
      width: pick('width'),
      height: pick('height'),
      negativePrompt: pick('negativePrompt'),
      promptPrefix: pick('promptPrefix'),
      vaeTiling: null,
      sageAttention: null,
    };
  }
}

module.exports = ImageModelTuneView;
