const SettingValueSpecs = require('./catalog/SettingValueSpecs');
const SettingValueText = require('./SettingValueText');
const SearchEngines = require('../browser/SearchEngines');

class SettingValueReader {
  constructor({ settingsDb, getLlm = () => global.__lumaLlmServerService || null, specs = SettingValueSpecs, runtimeName = null }) {
    this._db = settingsDb;
    this._getLlm = getLlm;
    this._specs = specs;
    this._runtimeName = runtimeName || SettingValueReader.runtimeName;
  }

  valueOf(entry) {
    if (!entry || !entry.key || !this._db) return null;
    const spec = this._specs[entry.id];
    if (!spec) return null;
    try {
      return SettingValueText.text(spec, this._rawValue(entry), {
        runtime: this._runtimeName, searchEngine: (id) => SearchEngines.byId(id, this._db).name,
      });
    } catch (_) {
      return null;
    }
  }

  _rawValue(entry) {
    const llm = entry.defaultsField ? this._getLlm() : null;
    if (llm && typeof llm.getDefaults === 'function') return llm.getDefaults()[entry.defaultsField];
    return this._db.get(entry.key, null);
  }

  static runtimeName(id) {
    try {
      const llm = require('../llm-server/runtimes/LlmRuntimeCatalog').shared.getById(id);
      if (llm && llm.name) return llm.name;
    } catch (_) {}
    try {
      const ImageRuntimeCatalog = require('../image-server/runtimes/ImageRuntimeCatalog');
      const img = ImageRuntimeCatalog.RUNTIMES.find((r) => r.id === id);
      if (img && img.name) return img.name;
    } catch (_) {}
    return null;
  }
}

module.exports = SettingValueReader;
