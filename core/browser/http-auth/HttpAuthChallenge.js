class HttpAuthChallenge {
  static MAX_REALM = 120;

  constructor({ requestId, tabId, details, authInfo, refused = false }) {
    this.requestId = requestId;
    this.tabId = tabId;
    this.key = HttpAuthChallenge.keyOf(authInfo);
    this.url = String((details && details.url) || '');
    this.isProxy = !!authInfo.isProxy;
    this.realm = HttpAuthChallenge.cleanRealm(authInfo.realm);
    this.host = this.isProxy ? `${authInfo.host}:${authInfo.port}` : HttpAuthChallenge._siteOf(this.url, authInfo);
    this.refused = refused;
    this.loginGone = false;
    this.forNavigation = false;
    this._callbacks = [];
  }

  static keyOf(authInfo) {
    return JSON.stringify([!!authInfo.isProxy, authInfo.scheme, authInfo.host, authInfo.port, authInfo.realm]);
  }

  static cleanRealm(realm) {
    const text = String(realm || '').replace(/[\p{C}\p{Z}]+/gu, ' ').trim();
    const characters = [...text];
    if (characters.length <= HttpAuthChallenge.MAX_REALM) return text;
    return `${characters.slice(0, HttpAuthChallenge.MAX_REALM - 3).join('').trimEnd()}...`;
  }

  get insecure() {
    return !this.isProxy && /^http:/i.test(this.url);
  }

  get siteUrl() {
    return this.isProxy ? null : this.url;
  }

  addRequest(callback, { forNavigation = false } = {}) {
    this._callbacks.push(callback);
    if (forNavigation) this.forNavigation = true;
  }

  signIn({ username, password }) {
    this._settle([username, password]);
  }

  cancel() {
    this._settle([]);
  }

  _settle(answer) {
    const callbacks = this._callbacks;
    this._callbacks = [];
    for (const callback of callbacks) {
      try { callback(...answer); } catch (_) {}
    }
  }

  static _siteOf(url, authInfo) {
    try { return new URL(url).host || authInfo.host; } catch (_) { return authInfo.host; }
  }
}

module.exports = HttpAuthChallenge;
