const LoginCheck = require('./LoginCheck');

class SignedOutTabFlag {
  static REPORTER = 'site-apis';

  constructor({ browser = null, findTab = () => null, logger = console }) {
    this._browser = browser;
    this._findTab = findTab;
    this._logger = logger;
    this._flagged = new Map();
    this._unsubscribe = null;
  }

  start() {
    if (this._unsubscribe || !this._browser || typeof this._browser.onTabNavigated !== 'function') return;
    this._unsubscribe = this._browser.onTabNavigated((tabId, url) => this._onNavigated(tabId, url));
  }

  stop() {
    if (this._unsubscribe) { try { this._unsubscribe(); } catch (_) {} }
    this._unsubscribe = null;
    for (const tabId of [...this._flagged.keys()]) this._clear(tabId);
  }

  signedOut(site, reason) {
    if (!this._supported()) return;
    const tab = this._safeFind(site);
    if (!tab || tab.id == null) return;
    const held = this._flagged.get(tab.id);
    this._flagged.set(tab.id, { site, sawSignIn: held ? held.sawSignIn : false });
    this._call('reportSignInNeeded', tab.id, { reporter: SignedOutTabFlag.REPORTER, reason: `${site.name || site.id} needs a sign-in: ${reason}` });
  }

  signedIn(site) {
    for (const [tabId, held] of [...this._flagged]) {
      if (held.site.id === site.id) this._clear(tabId);
    }
  }

  _onNavigated(tabId, url) {
    const held = this._flagged.get(tabId);
    if (!held || typeof url !== 'string') return;
    if (SignedOutTabFlag.isSignInPage(held.site, url)) { held.sawSignIn = true; return; }
    if (held.sawSignIn && SignedOutTabFlag._originOf(url) === held.site.origin) this._clear(tabId);
  }

  static isSignInPage(site, url) {
    const login = (site && site.login) || {};
    return LoginCheck.matchesPatterns(url, login.signInUrlPatterns) || LoginCheck.isKnownSignIn(url, site && site.origin);
  }

  _clear(tabId) {
    this._flagged.delete(tabId);
    this._call('clearSignInNeeded', tabId, SignedOutTabFlag.REPORTER);
  }

  _supported() {
    return !!this._browser && typeof this._browser.reportSignInNeeded === 'function';
  }

  _call(method, ...args) {
    if (!this._browser || typeof this._browser[method] !== 'function') return;
    try { this._browser[method](...args); } catch (err) { this._logger.warn(`site-apis: could not update the sign-in flag: ${err.message}`); }
  }

  _safeFind(site) {
    try { return this._findTab(site); } catch (_) { return null; }
  }

  static _originOf(url) {
    try { return new URL(url).origin; } catch (_) { return null; }
  }
}

module.exports = SignedOutTabFlag;
