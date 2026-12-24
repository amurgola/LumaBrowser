class AutomationServerSettings {
  static DEFAULT_HOST = '127.0.0.1';

  static NAMESPACE = null;
  static DEFAULT_PORT = null;

  constructor(rawDb) {
    this._db = rawDb;
  }

  read() {
    return {
      enabled: this._get('enabled', false),
      port: this._get('port', this.constructor.DEFAULT_PORT),
      host: this._get('host', AutomationServerSettings.DEFAULT_HOST),
      fallback: {
        defaultEnabled: this._get('fallback.enabled', false),
        onFindFail: this._get('fallback.onFindFail', true),
        onClickIntercepted: this._get('fallback.onClickIntercepted', true),
        slot: this._get('fallback.slot', null),
      },
    };
  }

  write(patch) {
    if (patch.enabled !== undefined) this._set('enabled', !!patch.enabled);
    if (patch.port !== undefined) this._set('port', Number(patch.port) || this.constructor.DEFAULT_PORT);
    if (patch.host !== undefined) this._set('host', String(patch.host));
    if (patch.fallback) this._writeFallback(patch.fallback);
  }

  _writeFallback(fallback) {
    if (fallback.defaultEnabled !== undefined) this._set('fallback.enabled', !!fallback.defaultEnabled);
    if (fallback.onFindFail !== undefined) this._set('fallback.onFindFail', !!fallback.onFindFail);
    if (fallback.onClickIntercepted !== undefined) this._set('fallback.onClickIntercepted', !!fallback.onClickIntercepted);
    if (fallback.slot !== undefined) this._set('fallback.slot', fallback.slot || null);
  }

  _get(name, defaultValue) {
    return this._db.get(`${this.constructor.NAMESPACE}.${name}`, defaultValue);
  }

  _set(name, value) {
    this._db.set(`${this.constructor.NAMESPACE}.${name}`, value);
  }
}

module.exports = AutomationServerSettings;
