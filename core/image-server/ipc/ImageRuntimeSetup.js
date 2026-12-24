const RuntimeSetup = require('../../shared/runtime/RuntimeSetup');
const ImageRuntimeCatalog = require('../runtimes/ImageRuntimeCatalog');
const ImageRuntimeInstaller = require('../runtimes/ImageRuntimeInstaller');

class ImageRuntimeSetup extends RuntimeSetup {
  static KIND = 'image-inference';

  constructor({ imageServerService, installer = ImageRuntimeInstaller.shared, catalog = new ImageRuntimeCatalog(), pickPath }) {
    super({ service: imageServerService, installer, catalog, pickPath });
  }

  install(id, send) {
    return this._install(id, send);
  }
}

module.exports = ImageRuntimeSetup;
