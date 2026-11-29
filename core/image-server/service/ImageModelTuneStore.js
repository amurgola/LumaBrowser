const ModelOverrideStore = require('../../llm-server/service/ModelOverrideStore');
const ImageTuneFields = require('../models/ImageTuneFields');

class ImageModelTuneStore extends ModelOverrideStore {
  static STORAGE_KEY = 'core.imageServer.modelTune';

  constructor(settingsDb) {
    super(settingsDb, ImageModelTuneStore.STORAGE_KEY);
  }

  _accepts() {
    return true;
  }

  _clean(_modelId, overrides) {
    return ImageTuneFields.clean(overrides);
  }
}

module.exports = ImageModelTuneStore;
