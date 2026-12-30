const os = require('os');
const path = require('path');

class Models3dPaths {
  static RUNTIME_ID = 'models-3d';
  static DATA_FOLDER = 'models-3d';

  constructor({ baseDir, dataDir = Models3dPaths.resolveDataDir() }) {
    this._baseDir = baseDir;
    this._dataDir = dataDir;
  }

  static resolveDataDir({ env = process.env, userData = Models3dPaths._electronUserData() } = {}) {
    if (env.LUMA_DATA_DIR) return env.LUMA_DATA_DIR;
    return userData || path.join(os.tmpdir(), 'lumabrowser');
  }

  get runtimesRoot() { return path.join(this._baseDir, 'runtimes'); }
  get trellisModelsDir() { return path.join(this._baseDir, 'models', '3d', 'trellis2'); }
  get runtimeDir() { return path.join(this._baseDir, 'runtimes', Models3dPaths.RUNTIME_ID); }
  get downloadsDir() { return path.join(this.runtimeDir, 'downloads'); }
  get scadRoot() { return path.join(this.runtimeDir, 'openscad'); }
  get assetsDir() { return path.join(this._dataDir, Models3dPaths.DATA_FOLDER, 'assets'); }

  scadDir(fingerprint) { return path.join(this.scadRoot, fingerprint); }
  scadEngineDir(fingerprint) { return path.join(this.scadDir(fingerprint), 'engine'); }
  scadFontsDir(fingerprint) { return path.join(this.scadDir(fingerprint), 'fonts'); }
  scadManifestPath(fingerprint) { return path.join(this.scadDir(fingerprint), 'runtime.json'); }

  static _electronUserData() {
    try {
      const { app } = require('electron');
      if (app && typeof app.getPath === 'function') return app.getPath('userData');
    } catch (_) {}
    return null;
  }
}

module.exports = Models3dPaths;
