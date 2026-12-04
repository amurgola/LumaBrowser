const fs = require('fs');
const path = require('path');
const ImageDimensions = require('../../shared/content/ImageDimensions');
const EditFrames = require('../EditFrames');
const ImageTuneFields = require('../models/ImageTuneFields');
const EditReferences = require('../../llm-server/chat/bridge/tools/media/EditReferences');

class ImageApiInputs {
  static MAX_PROMPT_CHARS = 8000;
  static MAX_IMAGE_BYTES = 32 * 1024 * 1024;
  static MAX_COUNT = 4;
  static MAX_SEED = 4294967295;
  static DEFAULT_TIMEOUT_SECONDS = 280;
  static MAX_TIMEOUT_SECONDS = 1800;
  static DATA_URL = /^data:image\/(png|jpe?g);base64,/i;
  static SETTING_FIELDS = Object.freeze(['steps', 'cfgScale', 'sampler', 'scheduler', 'negativePrompt']);
  static ASPECTS = EditFrames.NAMES.filter((name) => name !== 'match');

  constructor({ readFile = (file) => fs.promises.readFile(file) } = {}) {
    this._readFile = readFile;
  }

  static prompt(input, tool) {
    const text = input && typeof input.prompt === 'string' ? input.prompt.trim() : '';
    if (!text) return { error: `${tool} requires a non-empty "prompt".` };
    if (text.length > ImageApiInputs.MAX_PROMPT_CHARS) return { error: `"prompt" is longer than ${ImageApiInputs.MAX_PROMPT_CHARS} characters.` };
    return { prompt: text };
  }

  static settings(input) {
    const given = ImageTuneFields.pick(input || {}, ImageApiInputs.SETTING_FIELDS);
    const cleaned = ImageTuneFields.clean(given);
    const rejected = Object.keys(given).find((field) => given[field] != null && given[field] !== '' && cleaned[field] === undefined);
    if (rejected) return { error: ImageApiInputs._settingProblem(rejected) };
    const seed = ImageApiInputs._seed(input && input.seed);
    if (seed.error) return seed;
    const explicit = ImageTuneFields.QUALITY_FIELDS.filter((field) => cleaned[field] !== undefined);
    return { settings: { ...cleaned, seed: seed.value }, explicit };
  }

  static size(input) {
    const hasSize = input && (input.width != null || input.height != null);
    const aspect = input && typeof input.aspect === 'string' ? input.aspect.trim().toLowerCase() : '';
    if (hasSize && aspect) return { error: 'Give either "width" and "height", or "aspect", not both.' };
    if (aspect) return ImageApiInputs.ASPECTS.includes(aspect) ? { aspect } : { error: `"aspect" must be one of ${ImageApiInputs.ASPECTS.join(', ')}.` };
    if (!hasSize) return {};
    const cleaned = ImageTuneFields.clean({ width: input.width, height: input.height });
    if (cleaned.width === undefined || cleaned.height === undefined) {
      const [min, max] = ImageTuneFields.RANGES.width;
      return { error: `"width" and "height" must both be given, as whole numbers from ${min} to ${max}.` };
    }
    return { width: cleaned.width, height: cleaned.height };
  }

  static count(input) {
    const raw = input && input.count;
    if (raw == null || raw === '') return { count: 1 };
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 1 || n > ImageApiInputs.MAX_COUNT) return { error: `"count" must be a whole number from 1 to ${ImageApiInputs.MAX_COUNT}.` };
    return { count: n };
  }

  static timeoutMs(input) {
    const n = Number(input && input.timeoutSeconds);
    const seconds = Number.isFinite(n) && n > 0 ? Math.min(n, ImageApiInputs.MAX_TIMEOUT_SECONDS) : ImageApiInputs.DEFAULT_TIMEOUT_SECONDS;
    return Math.round(seconds * 1000);
  }

  async picture(input, field) {
    const inline = input && input[field];
    const file = input && input[`${field}Path`];
    if (inline && file) return { error: `Give either "${field}" or "${field}Path", not both.` };
    if (file) return this._fromFile(file, `${field}Path`);
    if (inline) return ImageApiInputs._fromBase64(inline, field);
    return { missing: true };
  }

  async references(input) {
    const raw = input && input.references;
    if (raw == null) return { refs: [] };
    if (!Array.isArray(raw)) return { error: '"references" must be an array of { image or imagePath, use }.' };
    const refs = [];
    for (const [index, entry] of raw.entries()) {
      const read = await this.picture(entry, 'image');
      const label = `references[${index}]`;
      if (read.missing) return { error: `${label} needs "image" (base64) or "imagePath".` };
      if (read.error) return { error: `${label}: ${read.error}` };
      refs.push({ id: label, use: ImageApiInputs._use(entry), content: read.base64 });
    }
    return { refs };
  }

  async _fromFile(file, field) {
    if (typeof file !== 'string' || !path.isAbsolute(file)) return { error: `"${field}" must be an absolute path to a PNG or JPEG file.` };
    let bytes;
    try {
      bytes = await this._readFile(file);
    } catch (err) {
      return { error: `"${field}" could not be read: ${err.code || err.message}.` };
    }
    return ImageApiInputs._checked(bytes, field);
  }

  static _fromBase64(value, field) {
    if (typeof value !== 'string') return { error: `"${field}" must be a base64 string or a data URL.` };
    const base64 = value.trim().replace(ImageApiInputs.DATA_URL, '');
    return ImageApiInputs._checked(Buffer.from(base64, 'base64'), field);
  }

  static _checked(bytes, field) {
    if (!bytes || !bytes.length) return { error: `"${field}" is empty.` };
    if (bytes.length > ImageApiInputs.MAX_IMAGE_BYTES) return { error: `"${field}" is larger than ${ImageApiInputs.MAX_IMAGE_BYTES / (1024 * 1024)} MB.` };
    const dims = ImageDimensions.read(bytes);
    if (!dims) return { error: `"${field}" is not a PNG or JPEG image.` };
    return { base64: bytes.toString('base64'), width: dims.width, height: dims.height };
  }

  static _seed(raw) {
    if (raw == null || raw === '' || Number(raw) === -1) return { value: Math.floor(Math.random() * 2147483647) };
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > ImageApiInputs.MAX_SEED) return { error: `"seed" must be a whole number from 0 to ${ImageApiInputs.MAX_SEED} (or -1 for a random one).` };
    return { value: n };
  }

  static _settingProblem(field) {
    if (field === 'sampler') return `"sampler" must be one of ${ImageTuneFields.SAMPLERS.join(', ')}.`;
    if (field === 'scheduler') return `"scheduler" must be one of ${ImageTuneFields.SCHEDULERS.join(', ')}.`;
    const range = ImageTuneFields.RANGES[field];
    if (range) return `"${field}" must be a number from ${range[0]} to ${range[1]}.`;
    return `"${field}" is not a valid value.`;
  }

  static _use(entry) {
    const raw = entry && typeof entry.use === 'string' ? entry.use : '';
    return raw.replace(/\s+/g, ' ').trim().slice(0, EditReferences.MAX_USE_CHARS);
  }
}

module.exports = ImageApiInputs;
