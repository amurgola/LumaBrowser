const SettingsValueStore = require('../database/SettingsValueStore');

class ClearOnExitStore extends SettingsValueStore {
  static STORAGE_KEY = 'core.browsingData.clearOnExit';

  constructor(db) {
    super(db, ClearOnExitStore.STORAGE_KEY);
  }

  read() {
    return this._read();
  }

  write({ kinds, owed }) {
    this._write({ kinds, owed });
  }

  _emptyValue() {
    return { kinds: [], owed: false };
  }

  _hasValidShape(value) {
    return !!value && Array.isArray(value.kinds);
  }
}

module.exports = ClearOnExitStore;
