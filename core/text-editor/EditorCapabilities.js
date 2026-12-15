const SettingsValueStore = require('../database/SettingsValueStore');

class EditorCapabilities extends SettingsValueStore {
  static STORAGE_KEY = 'core.textEditor.ai';
  static REASON = { OFF: 'off', NO_MODEL: 'no-model' };

  constructor(db, listModels) {
    super(db, EditorCapabilities.STORAGE_KEY);
    this._listModels = listModels;
  }

  choice() {
    return this._read();
  }

  choose(changes = {}) {
    const next = { ...this._read() };
    if (typeof changes.enabled === 'boolean') next.enabled = changes.enabled;
    if (typeof changes.model === 'string') next.model = changes.model.trim();
    this._write(next);
    return next;
  }

  current(toolNames = []) {
    const choice = this._read();
    const model = this._modelFor(choice);
    const reason = !choice.enabled ? EditorCapabilities.REASON.OFF : (model ? '' : EditorCapabilities.REASON.NO_MODEL);
    return { ai: !reason, reason, model: model || '', tools: reason ? [] : [...toolNames] };
  }

  _modelFor(choice) {
    const listed = this._listModels() || { models: [], defaultRef: null };
    const chosen = choice.model && (listed.models || []).some((model) => model.ref === choice.model) ? choice.model : '';
    return chosen || listed.defaultRef || '';
  }

  _emptyValue() {
    return { enabled: true, model: '' };
  }

  _hasValidShape(value) {
    return !!value && typeof value === 'object' && typeof value.enabled === 'boolean' && typeof value.model === 'string';
  }
}

module.exports = EditorCapabilities;
