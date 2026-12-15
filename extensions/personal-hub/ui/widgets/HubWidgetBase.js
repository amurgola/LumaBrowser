import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import HubWidgetStyles from './HubWidgetStyles.js';

export default class HubWidgetBase {
  static REFRESH_EVENTS = [];
  static DEBOUNCE_MS = 250;
  static TICK_MS = 0;
  static ATTENTION_AREA = null;
  static CONNECTION_EVENT = 'connection.changed';

  static ATTENTION_MARKUP = '<div class="hub-attention" res-display="attention.length > 0">'
    + '<div res="attention" res-use="attentionRow"></div></div>';
  static ATTENTION_ROW = '<div class="hub-attention-row" res-style="item.needsAttention ? \'\' : \'is-warn\'" res-attr="{ title: item.detail }">'
    + '<span class="hub-dot"></span><span class="hub-attention-text" res-prop="text"></span>'
    + '<button type="button" class="hub-toggle" res-display="canSignIn" res-onclick="res.signIn">Sign in</button></div>';

  constructor(root, host) {
    this.root = root;
    this.host = host;
    this.view = null;
    this._attention = null;
    this._data = null;
    this._detach = null;
    this._timer = null;
    this._ticker = null;
    this._loadSeq = 0;
    this._disposed = false;
  }

  async mount() {
    HubWidgetStyles.ensure(this.root.ownerDocument);
    this.root.classList.add('hub-widget');
    this.root.innerHTML = '';
    this._renderShell();
    this._mountAttention();
    this._subscribe();
    this._startTicking();
    await this.refresh();
    return () => this.dispose();
  }

  async refresh() {
    if (this._disposed) return;
    this._refreshAttention();
    const seq = ++this._loadSeq;
    try {
      const data = await this._load();
      if (this._disposed || seq !== this._loadSeq) return;
      this._data = data;
      this._paint();
      this._showError('');
      if (this.view) await this.view.settled();
    } catch (err) {
      if (seq === this._loadSeq) this._showError(err);
    }
  }

  dispose() {
    this._disposed = true;
    clearTimeout(this._timer);
    clearInterval(this._ticker);
    this._ticker = null;
    if (this._detach) {
      try { this._detach(); } catch (_) {}
      this._detach = null;
    }
  }

  async act(fn) {
    try {
      await fn();
      await this.refresh();
    } catch (err) {
      this._showError(err);
    }
  }

  _mountView({ markup, templates, state, handlers }) {
    this.view = new ResonantView({ markup, templates, state: { ...state, error: '' }, handlers }).mount(this.root);
    return this.view;
  }

  _renderShell() {
    throw new Error(`${this.constructor.name} must implement _renderShell()`);
  }

  _load() {
    throw new Error(`${this.constructor.name} must implement _load()`);
  }

  _paint() {
    throw new Error(`${this.constructor.name} must implement _paint()`);
  }

  _tick() {
    if (this._data != null) this._paint();
  }

  _startTicking() {
    const every = this.constructor.TICK_MS;
    if (!(every > 0)) return;
    this._ticker = setInterval(() => {
      if (this._disposed) return;
      try { this._tick(); } catch (err) { this._showError(err); }
    }, every);
    if (this._ticker && typeof this._ticker.unref === 'function') this._ticker.unref();
  }

  _subscribe() {
    if (!this.host || typeof this.host.onEvent !== 'function') return;
    const wanted = new Set(this.constructor.REFRESH_EVENTS);
    const area = this.constructor.ATTENTION_AREA;
    this._detach = this.host.onEvent((event) => {
      if (!event) return;
      if (area && event.type === HubWidgetBase.CONNECTION_EVENT) this._refreshAttention();
      else if (wanted.has(event.type)) this._scheduleRefresh();
    });
  }

  _mountAttention() {
    if (!this.constructor.ATTENTION_AREA) return;
    const slot = this.root.ownerDocument.createElement('div');
    const head = this.root.querySelector('.hub-head');
    this.root.insertBefore(slot, head ? head.nextSibling : null);
    this._attention = new ResonantView({
      markup: HubWidgetBase.ATTENTION_MARKUP,
      templates: { attentionRow: HubWidgetBase.ATTENTION_ROW },
      state: { attention: [] },
      handlers: { signIn: (row) => this.act(() => this.host.call('showConnectionTab', row.connectionKey)) },
    }).mount(slot);
  }

  async _refreshAttention() {
    const area = this.constructor.ATTENTION_AREA;
    if (!area || !this._attention || !this.host || typeof this.host.call !== 'function') return;
    let connections = [];
    try {
      const listed = await this.host.call('listConnections');
      connections = ((listed && listed.connections) || []).filter((c) => (c.areas || []).includes(area) && (c.needsAttention || c.status === 'missing'));
    } catch (_) {
      connections = [];
    }
    if (this._disposed) return;
    this._attention.set({ attention: connections.map((connection) => HubWidgetBase._attentionRow(connection)) });
  }

  static _attentionRow(connection) {
    const name = connection.name || connection.appLabel;
    return {
      key: connection.key,
      connectionKey: connection.key,
      text: connection.status === 'signed_out' ? `${name} is signed out` : `${name}: ${connection.detail}`,
      detail: connection.detail || '',
      needsAttention: !!connection.needsAttention,
      canSignIn: connection.tabId != null,
    };
  }

  _scheduleRefresh() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => { this.refresh(); }, this.constructor.DEBOUNCE_MS);
  }

  _showError(err) {
    if (this.view) this.view.state.error = err ? String((err && err.message) || err) : '';
  }

  _openUrl(url) {
    if (!url) return;
    try {
      const opened = this.host.openTab(url);
      if (opened && typeof opened.catch === 'function') opened.catch((err) => this._showError(err));
    } catch (err) {
      this._showError(err);
    }
  }
}
