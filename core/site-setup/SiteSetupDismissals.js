const SettingsValueStore = require('../database/SettingsValueStore');

class SiteSetupDismissals extends SettingsValueStore {
  static STORAGE_KEY = 'core.siteSetup.dismissed';

  constructor(db) {
    super(db, SiteSetupDismissals.STORAGE_KEY);
  }

  static keyFor(offerId, tab) {
    return `${offerId}|${(tab && tab.partition) || ''}|${(tab && tab.host) || ''}`;
  }

  has(offerId, tab) {
    return this._read().includes(SiteSetupDismissals.keyFor(offerId, tab));
  }

  add(offerId, tab) {
    const key = SiteSetupDismissals.keyFor(offerId, tab);
    const keys = this._read();
    if (!keys.includes(key)) this._write([...keys, key]);
  }

  remove(offerId, tab) {
    const key = SiteSetupDismissals.keyFor(offerId, tab);
    const keys = this._read();
    if (keys.includes(key)) this._write(keys.filter((k) => k !== key));
  }

  _emptyValue() {
    return [];
  }

  _hasValidShape(value) {
    return Array.isArray(value) && value.every((key) => typeof key === 'string');
  }
}

module.exports = SiteSetupDismissals;
