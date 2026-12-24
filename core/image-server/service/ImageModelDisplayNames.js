const ModelTextOverrides = require('../../database/ModelTextOverrides');
const ImageModelName = require('../models/ImageModelName');

class ImageModelDisplayNames extends ModelTextOverrides {
  static STORAGE_KEY = 'core.imageServer.modelDisplayNames';

  constructor(settingsDb) {
    super(settingsDb, ImageModelDisplayNames.STORAGE_KEY);
  }

  resolve(stem) {
    return ImageModelName.resolveDisplayName({ stem, overrides: this.all() });
  }
}

module.exports = ImageModelDisplayNames;
