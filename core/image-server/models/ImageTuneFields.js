const CivitaiSamplerMap = require('../civitai/CivitaiSamplerMap');

class ImageTuneFields {
  static QUALITY_FIELDS = Object.freeze(['steps', 'cfgScale', 'sampler', 'scheduler', 'flowShift']);

  static CONTENT_FIELDS = Object.freeze(['width', 'height', 'negativePrompt', 'promptPrefix']);

  static LAUNCH_FIELDS = Object.freeze(['vaeTiling', 'sageAttention']);

  static SWITCH_VALUES = Object.freeze(['on', 'off']);

  static RANGES = Object.freeze({ steps: [1, 150], cfgScale: [0, 30], flowShift: [0.1, 30], width: [64, 4096], height: [64, 4096] });

  static INTEGER_FIELDS = new Set(['steps', 'width', 'height']);

  static MAX_TEXT = Object.freeze({ negativePrompt: 2000, promptPrefix: 500 });

  static get FIELDS() {
    return [...ImageTuneFields.QUALITY_FIELDS, ...ImageTuneFields.CONTENT_FIELDS, ...ImageTuneFields.LAUNCH_FIELDS];
  }

  static get SAMPLERS() {
    return CivitaiSamplerMap.SAMPLERS;
  }

  static get SCHEDULERS() {
    return CivitaiSamplerMap.SCHEDULERS;
  }

  static clean(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const out = {};
    for (const field of ImageTuneFields.FIELDS) {
      const value = ImageTuneFields._cleanField(field, src[field]);
      if (value !== null) out[field] = value;
    }
    return out;
  }

  static pick(tune, fields) {
    const out = {};
    for (const field of fields) if (tune && tune[field] !== undefined) out[field] = tune[field];
    return out;
  }

  static _cleanField(field, value) {
    if (value === undefined || value === null || value === '') return null;
    if (ImageTuneFields.RANGES[field]) return ImageTuneFields._number(field, value);
    if (field === 'sampler') return ImageTuneFields._oneOf(value, ImageTuneFields.SAMPLERS);
    if (field === 'scheduler') return ImageTuneFields._oneOf(value, ImageTuneFields.SCHEDULERS);
    if (ImageTuneFields.MAX_TEXT[field]) return ImageTuneFields._text(field, value);
    if (ImageTuneFields.LAUNCH_FIELDS.includes(field)) return ImageTuneFields._oneOf(value, ImageTuneFields.SWITCH_VALUES);
    return null;
  }

  static _number(field, value) {
    const n = Number(value);
    const [min, max] = ImageTuneFields.RANGES[field];
    if (!Number.isFinite(n) || n < min || n > max) return null;
    return ImageTuneFields.INTEGER_FIELDS.has(field) ? Math.round(n) : Math.round(n * 100) / 100;
  }

  static _oneOf(value, allowed) {
    const id = String(value).trim().toLowerCase();
    return allowed.includes(id) ? id : null;
  }

  static _text(field, value) {
    const text = String(value).trim().slice(0, ImageTuneFields.MAX_TEXT[field]);
    if (field !== 'promptPrefix') return text || null;
    const tags = text.replace(/[\s,]+$/, '');
    return tags ? `${tags}, ` : null;
  }
}

module.exports = ImageTuneFields;
