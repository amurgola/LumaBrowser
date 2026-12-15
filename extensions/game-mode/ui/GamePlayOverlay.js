import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class GamePlayOverlay {
  static SANDBOX = 'allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-modals';

  static FOCUS_DELAY_MS = 50;

  static MARKUP = '<div class="gm-play" data-cm-overlay res-attr="{ hidden: !open }">'
    + '<div class="gm-play-bar">'
    + '<button type="button" class="gm-btn" data-gm="back" res-onclick="res.back">Back to chat</button>'
    + '<span class="gm-play-title" res="title"></span>'
    + '<span class="gm-ai-pill" res="pillText" res-attr="{ hidden: !pillShown }" '
    + 'res-style="pillClass"></span>'
    + '<span class="gm-play-spacer"></span>'
    + '<button type="button" class="gm-btn" data-gm="reload" res-onclick="res.reload">Reload</button>'
    + '<button type="button" class="gm-btn" data-gm="popout" res-onclick="res.popout">Pop out</button>'
    + '</div>'
    + '<div class="gm-play-body"></div>'
    + '</div>';

  constructor({ playUrl, onPopOut }) {
    this._playUrl = playUrl;
    this._onPopOut = onPopOut;
    this._el = null;
    this._view = null;
    this._frame = null;
  }

  get element() {
    return this._el;
  }

  listen(win) {
    win.addEventListener('message', (e) => this._onMessage(e));
  }

  show(title, ai) {
    this._ensure();
    this._view.set({ open: true, title: title || 'Game', ...GamePlayOverlay._pillState(ai ? { online: true, pending: 0 } : null) }).flush();
    this._frame.src = this._playUrl(true);
    setTimeout(() => { try { this._frame.focus(); } catch (_) {} }, GamePlayOverlay.FOCUS_DELAY_MS);
  }

  hide() {
    if (!this._view) return;
    this._view.set({ open: false }).flush();
    if (this._frame) this._frame.src = 'about:blank';
  }

  setAiPill(st) {
    if (!this._view) return;
    this._view.set(GamePlayOverlay._pillState(st)).flush();
  }

  static _pillState(st) {
    if (!st) return { pillShown: false, pillText: '', pillClass: '' };
    const pending = Number(st.pending) || 0;
    const classes = [pending > 0 ? 'gm-ai-busy' : '', st.online === false ? 'gm-ai-off' : ''];
    return { pillShown: true, pillText: GamePlayOverlay._pillText(st.online, pending), pillClass: classes.join(' ') };
  }

  static _pillText(online, pending) {
    if (online === false) return 'AI offline';
    return pending > 0 ? `AI thinking${pending > 1 ? ` (${pending})` : ''}` : 'AI ready';
  }

  _ensure() {
    if (this._el && this._el.isConnected) return;
    document.body.insertAdjacentHTML('beforeend', GamePlayOverlay.MARKUP);
    this._el = document.body.lastElementChild;
    this._view = new ResonantView({
      state: { open: false, title: '', ...GamePlayOverlay._pillState(null) },
      handlers: { back: () => this.hide(), reload: () => this._reload(), popout: () => this._onPopOut() },
    }).mount(this._el);
    this._frame = this._createFrame();
    this._el.querySelector('.gm-play-body').appendChild(this._frame);
  }

  _createFrame() {
    const frame = document.createElement('iframe');
    frame.className = 'gm-frame';
    frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.setAttribute('sandbox', GamePlayOverlay.SANDBOX);
    return frame;
  }

  _reload() {
    this._frame.src = this._playUrl(true);
    this._frame.focus();
  }

  _onMessage(e) {
    const d = e && e.data;
    if (!d || d.type !== 'luma-ai-status') return;
    if (!this._frame || e.source !== this._frame.contentWindow) return;
    this.setAiPill(d);
  }
}
