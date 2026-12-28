import ResonantView from '../../../../../llm-server/ui/js/resonant/ResonantView.js';

export default class PairingGate {
  static EXPIRED = 'Pairing expired. Enter the PIN or your access key again.';
  static ENDED = 'Pairing ended. Enter the PIN or your access key again.';
  static LINK_PARAM = 'apiKey';
  static SESSION_PARAM = 'session';
  static OPTION_ROW = '<a class="pair-option luma-btn luma-btn--block" res-attr="{ href: url }" res-prop="label"></a>';
  static LOAD_FAILED = 'Chat UI failed to load. Refresh the page.';
  static CONNECT_FAILED = 'Could not connect.';
  static CONNECTING = 'Connecting…';
  static CONNECT = 'Connect';
  static DEFAULT_HOST = 'LumaBrowser';
  static PASSWORD_SIGN_IN = 'password';
  static SIGN_IN_HELP = 'Enter the PIN from the host\'s Network Sharing settings, or paste your access key.';
  static SIGN_IN_HELP_WITH_PASSWORD = 'Enter the PIN from the host\'s Network Sharing settings, paste your access key, or sign in with your username and password.';
  static SECRET_PLACEHOLDER = 'PIN or access key';
  static SECRET_PLACEHOLDER_WITH_PASSWORD = 'PIN, access key or password';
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
    this._view = this._buildView();
  }

  async start() {
    this._win.addEventListener('luma-unauthorized', () => this._onUnauthorized());
    const hostName = this._showHostName();
    this._keepReturnedSession();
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
    const username = String(this._view.state.username || '').trim();
    const typed = String(this._view.state.pin || '');
    const value = username ? typed : typed.trim();
    if (!value) return;
    if (await this._signIn(value, username)) this._draw({ pin: '' });
  }

  _buildView() {
    return new ResonantView({
      templates: { signInOption: PairingGate.OPTION_ROW },
      state: {
        booting: true, gateShown: false, hostName: PairingGate.DEFAULT_HOST, pin: '', username: '', passwordOffered: false,
        secretPlaceholder: PairingGate.SECRET_PLACEHOLDER, signInHelp: PairingGate.SIGN_IN_HELP, signInOptions: [], busy: false, connectLabel: PairingGate.CONNECT, error: '',
      },
      handlers: {
        connect: () => this.submitPin(),
        pinKey: (item, event) => { if (event.key === 'Enter') this.submitPin(); },
      },
    }).mount(this._byId('pairGate'));
  }

  _draw(values) {
    this._view.set(values);
    this._view.flush();
  }

  async _signIn(secret, username = '') {
    this._setBusy(true);
    try {
      await (username ? this._api.pair(secret, username) : this._api.pair(secret));
      this._enter();
      return true;
    } catch (e) {
      this._showGate((e && e.message) || PairingGate.CONNECT_FAILED);
      return false;
    } finally {
      this._setBusy(false);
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

  async _showHostName() {
    try {
      const meta = await this._withinWaitLimit(this._api.info());
      if (meta) this._draw({ hostName: meta.name || PairingGate.DEFAULT_HOST, ...PairingGate._signInFields(meta) });
    } catch (_) {}
  }

  static _signInFields(meta) {
    const passwordOffered = Array.isArray(meta.signIn) && meta.signIn.includes(PairingGate.PASSWORD_SIGN_IN);
    return {
      passwordOffered,
      secretPlaceholder: passwordOffered ? PairingGate.SECRET_PLACEHOLDER_WITH_PASSWORD : PairingGate.SECRET_PLACEHOLDER,
      signInHelp: passwordOffered ? PairingGate.SIGN_IN_HELP_WITH_PASSWORD : PairingGate.SIGN_IN_HELP,
      signInOptions: PairingGate._signInOptions(meta.signInOptions),
    };
  }

  static _signInOptions(options) {
    if (!Array.isArray(options)) return [];
    return options.filter((option) => option && option.label && PairingGate._isLocalPath(option.url))
      .map((option) => ({ key: option.url, label: String(option.label), url: option.url }));
  }

  static _isLocalPath(url) {
    return typeof url === 'string' && /^\/(?![\/\\])\S*$/.test(url);
  }

  _keepReturnedSession() {
    const location = this._win.location;
    if (!location || !location.hash) return;
    const fields = new URLSearchParams(location.hash.slice(1));
    const session = (fields.get(PairingGate.SESSION_PARAM) || '').trim();
    if (!session) return;
    this._api.setToken(session);
    fields.delete(PairingGate.SESSION_PARAM);
    const rest = fields.toString();
    const history = this._win.history;
    if (history && typeof history.replaceState === 'function') history.replaceState(null, '', location.pathname + location.search + (rest ? `#${rest}` : ''));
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
    this._draw({ booting: false });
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
    this._draw(message ? { gateShown: true, error: message } : { gateShown: true });
    this._pageReady();
  }

  _hideGate() {
    this._draw({ gateShown: false });
  }

  _setBusy(busy) {
    const values = { busy, connectLabel: busy ? PairingGate.CONNECTING : PairingGate.CONNECT };
    if (busy) values.error = '';
    this._draw(values);
  }

  _byId(id) {
    return this._doc.getElementById(id);
  }
}
