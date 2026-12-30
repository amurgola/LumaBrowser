const crypto = require('crypto');
const HttpAuthChallenge = require('./HttpAuthChallenge');
const VaultSites = require('../../vault/VaultSites');

class HttpAuthPrompts {
  static STATE_EVENT = 'http-auth:state';

  constructor({ logins, getTabViewManager }) {
    this._logins = logins;
    this._tvm = getTabViewManager;
    this._open = new Map();
    this._answered = new Map();
  }

  listen(app) {
    app.on('login', (event, webContents, details, authInfo, callback) =>
      this.onLogin(event, webContents, details, authInfo, callback));
  }

  attachTabs(tvm) {
    tvm.on('viewAttached', (webContents, entry) => this._watchNavigation(webContents, entry.id));
    tvm.on('tabClosed', (tabId) => this._cancelTab(tabId));
    tvm.on('tabTransferred', (tabId, fromWindowId) => this._send(tvm.getWindow(fromWindowId), tabId, null));
  }

  onLogin(event, webContents, details, authInfo, callback) {
    const tabId = this._promptableTab(webContents);
    if (tabId === null || !this._mayAsk(tabId, details, authInfo)) return;
    event.preventDefault();
    const challenge = this._challengeFor(tabId, details, authInfo);
    challenge.addRequest(callback, { forNavigation: details.isRequestForNavigation === true });
    this._push(tabId);
  }

  stateFor(tabId) {
    const challenge = this._line(tabId)[0];
    if (!challenge) return null;
    const { requestId, host, isProxy, realm, insecure, refused, loginGone } = challenge;
    return { requestId, host, isProxy, realm, insecure, refused, loginGone, ...this._logins.offersFor(challenge.siteUrl) };
  }

  signIn(requestId, answer) {
    const challenge = this._find(requestId);
    if (!challenge) return;
    const credentials = this._credentials(challenge, answer);
    if (!credentials) {
      challenge.loginGone = true;
      this._push(challenge.tabId);
      return;
    }
    this._answered.set(challenge.tabId, challenge.key);
    this._remove(challenge);
    challenge.signIn(credentials);
  }

  cancel(requestId) {
    const challenge = this._find(requestId);
    if (!challenge) return;
    this._remove(challenge);
    challenge.cancel();
  }

  windowOf(requestId) {
    const challenge = this._find(requestId);
    return challenge ? this._tvm().windowOfTab(challenge.tabId) : null;
  }

  _mayAsk(tabId, details, authInfo) {
    if (authInfo.isProxy || details.isRequestForNavigation) return true;
    const asking = VaultSites.originOf(details.url);
    return asking !== null && asking === VaultSites.originOf(this._tvm().getEntry(tabId).url);
  }

  _promptableTab(webContents) {
    const tvm = this._tvm();
    const tabId = tvm && webContents ? tvm.findTabIdByWebContents(webContents) : null;
    if (tabId === null || tvm.getEntry(tabId).silent) return null;
    return HttpAuthPrompts._isLive(tvm.windowOfTab(tabId)) ? tabId : null;
  }

  _challengeFor(tabId, details, authInfo) {
    const key = HttpAuthChallenge.keyOf(authInfo);
    const line = this._line(tabId);
    const open = line.find((challenge) => challenge.key === key);
    if (open) return open;
    const refused = details.firstAuthAttempt === false && this._answered.get(tabId) === key;
    const challenge = new HttpAuthChallenge({ requestId: crypto.randomUUID(), tabId, details, authInfo, refused });
    this._open.set(tabId, [...line, challenge]);
    return challenge;
  }

  _credentials(challenge, { username, password, loginId }) {
    if (loginId) return this._logins.credentials(challenge.siteUrl, loginId);
    return { username, password };
  }

  _watchNavigation(webContents, tabId) {
    webContents.on('did-start-navigation', (details) => {
      if (details.isMainFrame && !details.isSameDocument) this._cancelTab(tabId);
    });
    webContents.on('did-stop-loading', () => this._cancelWhere(tabId, (challenge) => challenge.forNavigation));
  }

  _cancelTab(tabId) {
    this._answered.delete(tabId);
    this._cancelWhere(tabId, () => true);
  }

  _cancelWhere(tabId, isOver) {
    for (const challenge of this._line(tabId).filter(isOver)) this.cancel(challenge.requestId);
  }

  _line(tabId) {
    return this._open.get(tabId) || [];
  }

  _find(requestId) {
    return [...this._open.values()].flat().find((challenge) => challenge.requestId === requestId) || null;
  }

  _remove(challenge) {
    const rest = this._line(challenge.tabId).filter((other) => other !== challenge);
    if (rest.length) this._open.set(challenge.tabId, rest);
    else this._open.delete(challenge.tabId);
    this._push(challenge.tabId);
  }

  _push(tabId) {
    const tvm = this._tvm();
    this._send(tvm && tvm.windowOfTab(tabId), tabId, this.stateFor(tabId));
  }

  _send(win, tabId, prompt) {
    if (HttpAuthPrompts._isLive(win)) win.webContents.send(HttpAuthPrompts.STATE_EVENT, { tabId, prompt });
  }

  static _isLive(win) {
    return !!win && !win.isDestroyed();
  }
}

module.exports = HttpAuthPrompts;
