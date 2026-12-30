import KeyboardHolder from '../keyboard/KeyboardHolder.js';

export default class HttpAuthPrompt {
  static LAYER = 'auth';

  static EST_HEIGHT = 230;

  static MAX_HEIGHT = 520;

  static REFUSED = 'That username or password was not accepted.';

  static LOGIN_GONE = 'That saved login cannot be used now. Pick another one or type the password.';

  static INSECURE = 'This connection is not private. Your password is sent unprotected.';

  constructor({ store, addressBar, bounds, openPasswords }) {
    this._store = store;
    this._addressBar = addressBar;
    this._bounds = bounds;
    this._openPasswords = openPasswords;
    this._prompts = new Map();
    this._onScreen = null;
  }

  get size() {
    return this._prompts.size;
  }

  install() {
    const api = window.httpAuthAPI;
    if (!api) return;
    api.onState((p) => this._onState(p));
    this.sync();
  }

  onTabSwitched() {
    this.render();
    return this.sync();
  }

  onPageMoved() {
    return this.size ? this.onTabSwitched() : undefined;
  }

  async sync() {
    const tabId = this._store.activeTabId;
    if (tabId == null || !window.httpAuthAPI) return;
    this._onState({ tabId, prompt: await window.httpAuthAPI.state(tabId) });
  }

  render() {
    const overlay = window.chromeOverlayAPI;
    if (!overlay) return;
    const prompt = this._prompts.get(this._store.activeTabId);
    if (!prompt || this._pageCovered()) { overlay.hide(HttpAuthPrompt.LAYER); this._onScreen = null; return; }
    const appears = this._onScreen !== prompt.requestId;
    this._onScreen = prompt.requestId;
    overlay.show({
      id: HttpAuthPrompt.LAYER, surface: HttpAuthPrompt.surface(prompt), focusable: true, takeKeyboard: appears,
      ...this._placement(), estHeight: appears ? HttpAuthPrompt.EST_HEIGHT : null,
    });
  }

  static surface(p) {
    return {
      kind: 'signIn', key: `auth-${p.requestId}`, requestId: p.requestId,
      title: p.isProxy ? `Sign in to the proxy ${p.host}` : `Sign in to ${p.host}`,
      realmText: p.realm ? `${p.isProxy ? 'The proxy' : 'The site'} says: "${p.realm}"` : '',
      problemText: HttpAuthPrompt._problem(p),
      warningText: p.insecure ? HttpAuthPrompt.INSECURE : '',
      logins: p.logins.map((login) => ({
        key: login.id, id: login.id, username: login.username, label: login.username || '(no username)', hint: login.related ? login.host : '',
      })),
      unlock: p.locked ? [{ key: 'unlock', action: 'auth-unlock', id: p.requestId, label: 'Unlock saved logins', primary: false }] : [],
      draft: { username: '', password: '', loginId: '' },
    };
  }

  handleAction(payload) {
    if (payload.action === 'auth-unlock') this._openPasswords();
  }

  _onState({ tabId, prompt }) {
    if (prompt) this._prompts.set(tabId, prompt);
    else this._prompts.delete(tabId);
    if (tabId !== this._store.activeTabId) return;
    const wasOnScreen = this._onScreen !== null;
    this.render();
    if (!prompt && wasOnScreen) KeyboardHolder.toPage();
  }

  _pageCovered() {
    const rect = this._bounds.computeBounds();
    return !rect.width || !rect.height;
  }

  static _problem(p) {
    if (p.loginGone) return HttpAuthPrompt.LOGIN_GONE;
    return p.refused ? HttpAuthPrompt.REFUSED : '';
  }

  _placement() {
    const r = this._addressBar.anchorRect() || { left: 12, bottom: 48 };
    const width = Math.min(380, Math.max(260, window.innerWidth - 24));
    const x = Math.max(0, Math.min(r.left, window.innerWidth - width));
    const y = r.bottom + 6;
    return { x, y, width, maxHeight: Math.min(HttpAuthPrompt.MAX_HEIGHT, window.innerHeight - y) };
  }
}
