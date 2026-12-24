const KeyedSettings = require('./KeyedSettings');

class ModelServerSettings extends KeyedSettings {
  static KEYS = null;

  constructor(settingsDb, { defaultModelsDir }) {
    super(settingsDb);
    this._defaultModelsDir = defaultModelsDir;
  }

  isEnabled() {
    return !!this._db.get(this.constructor.KEYS.enabled, false);
  }

  setEnabled(enabled) {
    this._db.set(this.constructor.KEYS.enabled, !!enabled);
  }

  getModelsDirConfig() {
    const configured = this._db.get(this.constructor.KEYS.modelsDir, '') || '';
    const defaultPath = this._defaultModelsDir();
    return {
      configured: configured || null,
      effectivePath: configured || defaultPath,
      defaultPath,
      isUsingDefault: !configured,
    };
  }

  setModelsDir(dir) {
    this._setOrDelete(this.constructor.KEYS.modelsDir, dir ? String(dir) : null);
    return this.getModelsDirConfig();
  }
}

module.exports = ModelServerSettings;
