const ImageTuneFields = require('../models/ImageTuneFields');

class ImageTuneLayer {
  static onto(model, tune) {
    const clean = ImageTuneFields.clean(tune);
    if (!model || !Object.keys(clean).length) return model;
    const tuned = ImageTuneFields.pick(clean, [...ImageTuneFields.QUALITY_FIELDS, ...ImageTuneFields.CONTENT_FIELDS]);
    return { ...model, defaults: { ...(model.defaults || {}), ...tuned }, tune: clean };
  }

  static recipeOverrides(model) {
    return ImageTuneFields.pick(model && model.tune, [...ImageTuneFields.QUALITY_FIELDS, ...ImageTuneFields.CONTENT_FIELDS]);
  }

  static overRequest(request, model) {
    const quality = ImageTuneFields.pick(model && model.tune, ImageTuneFields.QUALITY_FIELDS);
    for (const field of ImageTuneLayer.explicitFields(request)) {
      if (request[field] !== undefined && request[field] !== null) delete quality[field];
    }
    return Object.keys(quality).length ? { ...request, ...quality } : request;
  }

  static EXPLICIT_MARKER = 'explicitSettings';

  static explicitFields(request) {
    const marker = request && request[ImageTuneLayer.EXPLICIT_MARKER];
    if (marker === true) return ImageTuneFields.QUALITY_FIELDS;
    return Array.isArray(marker) ? marker.filter((f) => ImageTuneFields.QUALITY_FIELDS.includes(f)) : [];
  }

  static launchChoice(model, field) {
    const value = model && model.tune ? model.tune[field] : null;
    return ImageTuneFields.SWITCH_VALUES.includes(value) ? value : null;
  }
}

module.exports = ImageTuneLayer;
