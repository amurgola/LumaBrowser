export default class PairingGate {
  static EXPIRED = 'Pairing expired. Enter the PIN or your access key again.';
  static ENDED = 'Pairing ended. Enter the PIN or your access key again.';
  static LINK_PARAM = 'apiKey';
  static LOAD_FAILED = 'Chat UI failed to load. Refresh the page.';
  static CONNECT_FAILED = 'Could not connect.';
  static CONNECTING = 'Connecting…';
  static CONNECT = 'Connect';
  static DEFAULT_HOST = 'LumaBrowser';
  static WAIT_LIMIT_MS = 5000;
  static NATIVE_READY_BRIDGE = 'LumaAndroidPage';

  constructor({ api, chatApi, chatMode, doc, win, onMounted = () => {} }) {
    this._api = api;
    this._chatApi = chatApi;
    this._chatMode = chatMode;
    this._doc = doc;
    this._win = win;
    this._onMounted = onMounted;
    this._mounted = false;
    this._mounting = null;
    this._waitUntil = Date.now() + PairingGate.WAIT_LIMIT_MS;
  }

  async start() {
    this._wirePinForm();
    this._win.addEventListener('luma-unauthorized', () => this._onUnauthorized());
    const hostName = this._showHostName();
    const linkKey = this._takeLinkKey();
    if (linkKey) {
      await hostName;
      return this._signIn(linkKey);
    }
    return this.tryEnter(hostName);
  }

  async tryEnter(hostName = Promise.resolve()) {
    if (!this._api.getToken()) {
      await hostName;
      return this._showGate();
    }
    try {
      await this._withinWaitLimit(this._api.listModels());
    } catch (e) {
      if (e && e.unauthorized) {
        this._api.setToken(null);
        await hostName;
        return this._showGate(PairingGate.EXPIRED);
      }
    }
    return this._enter();
  }

  async submitPin() {
    const pin = this._byId('pair-pin');
    const value = (pin.value || '').trim();
    if (!value) return;
    if (await this._signIn(value)) pin.value = '';
  }

  async _signIn(secret) {
    const btn = this._byId('pair-btn');
    this._setBusy(btn, true);
    try {
      await this._api.pair(secret);
      this._enter();
      return true;
    } catch (e) {
      this._showGate((e && e.message) || PairingGate.CONNECT_FAILED);
      return false;
    } finally {
      this._setBusy(btn, false);
    }
  }

  _takeLinkKey() {
    const location = this._win.location;
    if (!location || !location.href) return null;
    const url = new URL(location.href);
    const key = (url.searchParams.get(PairingGate.LINK_PARAM) || '').trim();
    if (!key) return null;
    url.searchParams.delete(PairingGate.LINK_PARAM);
    const history = this._win.history;
    if (history && typeof history.replaceState === 'function') history.replaceState(null, '', url.pathname + url.search + url.hash);
    return key;
  }

  _wirePinForm() {
    this._byId('pair-btn').addEventListener('click', () => this.submitPin());
    this._byId('pair-pin').addEventListener('keydown', (e) => { if (e.key === 'Enter') this.submitPin(); });
  }

  async _showHostName() {
    try {
      const meta = await this._withinWaitLimit(this._api.info());
      if (meta) this._byId('pair-host').textContent = meta.name || PairingGate.DEFAULT_HOST;
    } catch (_) {}
  }

  _onUnauthorized() {
    this._api.setToken(null);
    this._showGate(PairingGate.ENDED);
  }

  _enter() {
    this._hideGate();
    this._mountChat();
    return this._revealWhenMounted();
  }

  async _revealWhenMounted() {
    await this._withinWaitLimit(this.whenMounted());
    this._pageReady();
  }

  _withinWaitLimit(promise) {
    let timer = null;
    const left = Math.max(0, this._waitUntil - Date.now());
    const limit = new Promise((resolve) => { timer = setTimeout(resolve, left); });
    return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
  }

  _pageReady() {
    this._byId('boot-view').style.display = 'none';
    const bridge = this._win[PairingGate.NATIVE_READY_BRIDGE];
    try {
      if (bridge && typeof bridge.ready === 'function') bridge.ready();
    } catch (_) {}
  }

  _mountChat() {
    if (this._mounted) return this._chatMode.show();
    if (!this._chatMode || typeof this._chatMode.mount !== 'function') return this._showGate(PairingGate.LOAD_FAILED);
    this._doc.body.classList.add('chat-mode');
    const root = this._byId('chatRoot');
    this._mounting = Promise.resolve(this._chatMode.mount(root, this._chatApi)).catch(() => {})
      .then(() => this._onMounted(root)).catch(() => {});
    this._chatMode.show();
    this._mounted = true;
    return undefined;
  }

  whenMounted() {
    return this._mounting || Promise.resolve();
  }

  _showGate(message) {
    this._byId('pair-view').style.display = 'flex';
    if (message) this._showError(message);
    this._pageReady();
  }

  _hideGate() {
    this._byId('pair-view').style.display = 'none';
  }

  _showError(message) {
    const el = this._byId('pair-error');
    el.textContent = message;
    el.style.display = 'block';
  }

  _setBusy(btn, busy) {
    btn.disabled = busy;
    btn.textContent = busy ? PairingGate.CONNECTING : PairingGate.CONNECT;
    if (busy) this._byId('pair-error').style.display = 'none';
  }

  _byId(id) {
    return this._doc.getElementById(id);
  }
}
