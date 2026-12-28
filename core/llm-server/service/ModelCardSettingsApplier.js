const ChatModelRef = require('../chat/router/ChatModelRef');
const ModelCardSettings = require('../models/ModelCardSettings');
const ModelSettings = require('./ModelSettings');

class ModelCardSettingsApplier {
  static NO_REPO = 'This model was not downloaded from Hugging Face here, so there is no model card to read.';

  constructor({ modelSettings, hubRepos = () => ({}), reader = null, find = (repoId, opts) => ModelCardSettings.find(repoId, opts) } = {}) {
    this._settings = modelSettings;
    this._hubRepos = hubRepos;
    this._reader = reader;
    this._find = find;
  }

  async apply({ repoId, filePath = null, modelRef = null, signal = null } = {}) {
    try {
      const ref = modelRef || (filePath ? ModelSettings.localRef(filePath) : null);
      const settings = this._modelSettings();
      if (!repoId || !ref || !settings) return { found: false };
      const hit = await this._find(repoId, { signal, reader: this._reader });
      if (!hit) return { found: false, modelRef: ref };
      const { applied, kept } = settings.applySuggested(ref, hit.settings, hit.text);
      return { found: true, applied, kept, source: hit.text, sourceRepo: hit.source.repoId, modelRef: ref };
    } catch (err) {
      return { found: false, error: (err && err.message) || String(err) };
    }
  }

  async detect(modelRef, { signal = null } = {}) {
    const repoId = this._repoOf(modelRef);
    if (!repoId) throw new Error(ModelCardSettingsApplier.NO_REPO);
    return { ...(await this.apply({ repoId, modelRef, signal })), repoId };
  }

  pending(modelRef) {
    const settings = this._modelSettings();
    return !!(settings && this._repoOf(modelRef) && !settings.settingsSource(modelRef));
  }

  _modelSettings() {
    return typeof this._settings === 'function' ? this._settings() : this._settings;
  }

  _repoOf(modelRef) {
    if (!ChatModelRef.isLocal(modelRef)) return null;
    try {
      return (this._hubRepos() || {})[ChatModelRef.localName(modelRef)] || null;
    } catch (_) {
      return null;
    }
  }
}

module.exports = ModelCardSettingsApplier;
