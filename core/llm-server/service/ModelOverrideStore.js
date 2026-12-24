const SettingsMapStore = require('../../database/SettingsMapStore');
const ModelOverrides = require('../../shared/llm/ModelOverrides');
const ChatModelRef = require('../chat/router/ChatModelRef');

class ModelOverrideStore extends SettingsMapStore {
  static STORAGE_KEY = 'core.llmServer.modelOverrides';

  constructor(settingsDb, storageKey = ModelOverrideStore.STORAGE_KEY) {
    super(settingsDb, storageKey);
  }

  get(modelRef) {
    if (!modelRef) return {};
    return this._clean(modelRef, this._read()[modelRef]);
  }

  set(modelRef, overrides) {
    if (!modelRef || !this._accepts(modelRef)) return {};
    const clean = this._clean(modelRef, overrides);
    const entries = this.all();
    if (ModelOverrides.isEmpty(clean)) delete entries[modelRef];
    else entries[modelRef] = clean;
    this._write(entries);
    return clean;
  }

  _accepts(modelRef) {
    return !ChatModelRef.isProfile(modelRef);
  }

  _clean(modelRef, overrides) {
    return ModelOverrides.clean(overrides, { launch: ChatModelRef.isLocal(modelRef) });
  }
}

module.exports = ModelOverrideStore;
