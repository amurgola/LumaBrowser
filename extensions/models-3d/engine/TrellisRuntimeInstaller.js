const RuntimeInstaller = require('../../../core/shared/runtime/RuntimeInstaller');
const TrellisRuntimeCatalog = require('./TrellisRuntimeCatalog');

class TrellisRuntimeInstaller extends RuntimeInstaller {
  static USER_AGENT = 'LumaBrowser-Models3d';

  constructor(catalog = TrellisRuntimeCatalog.shared, seams = {}) {
    super({ ...seams, catalog, userAgent: TrellisRuntimeInstaller.USER_AGENT, expectedKind: TrellisRuntimeCatalog.KIND, kindNoun: '3D inference' });
  }
}

module.exports = TrellisRuntimeInstaller;
