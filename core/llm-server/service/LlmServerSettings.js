const ModelServerSettings = require('../../database/ModelServerSettings');
const GpuHeadroom = require('../../shared/runtime/GpuHeadroom');

class LlmServerSettings extends ModelServerSettings {
  static KEYS = {
    enabled: 'core.llmServer.enabled',
    openTabOnLoad: 'core.llmServer.openTabOnLoad',
    modelsDir: 'core.llmServer.modelsDir',
    autoUnloadMs: 'core.llmServer.defaults.autoUnloadMs',
    unloadOnVramPressure: 'core.llm.unloadOnVramPressure',
    vramWarning: 'core.llm.vramWarning',
  };

  static DEFAULT_AUTO_UNLOAD_MS = 15 * 60 * 1000;

  constructor(settingsDb, options) {
    super(settingsDb, options);
    GpuHeadroom.load(settingsDb);
  }

  getOpenTabOnLoad() {
    return !!this._db.get(LlmServerSettings.KEYS.openTabOnLoad, false);
  }

  setOpenTabOnLoad(value) {
    this._db.set(LlmServerSettings.KEYS.openTabOnLoad, !!value);
    return this.getOpenTabOnLoad();
  }

  getAutoUnloadMs() {
    const ms = Number(this._db.get(LlmServerSettings.KEYS.autoUnloadMs, 0));
    return Number.isFinite(ms) && ms > 0 ? Math.floor(ms) : 0;
  }

  setAutoUnloadMs(ms) {
    const value = Math.max(0, Math.floor(Number(ms) || 0));
    this._setOrDelete(LlmServerSettings.KEYS.autoUnloadMs, value > 0 ? value : null);
    return value;
  }

  getUnloadOnVramPressure() {
    return this._db.get(LlmServerSettings.KEYS.unloadOnVramPressure, false) === true;
  }

  setUnloadOnVramPressure(value) {
    const on = value === true;
    this._setOrDelete(LlmServerSettings.KEYS.unloadOnVramPressure, on ? true : null);
    return on;
  }

  getVramWarning() {
    return this._db.get(LlmServerSettings.KEYS.vramWarning, true) !== false;
  }

  setVramWarning(value) {
    const on = value !== false;
    this._setOrDelete(LlmServerSettings.KEYS.vramWarning, on ? null : false);
    return on;
  }

  getGpuHeadroomBytes() {
    return GpuHeadroom.bytes();
  }

  setGpuHeadroomBytes(bytes) {
    return GpuHeadroom.save(this._db, bytes);
  }
}

module.exports = LlmServerSettings;
