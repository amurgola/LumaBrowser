import ResonantView from '../resonant/ResonantView.js';

export default class PageTips {
  static DELAY_MS = 450;
  static WARM_MS = 300;
  static GAP = 6;
  static MARGIN = 4;
  static MAX_WIDTH = 360;

  static MARKUP = '<div class="page-tip" res="tipText" res-display="tipText" res-attr="{ style: tipStyle }"></div>';

  static RULES = 'display: inline-block; box-sizing: border-box; padding: 4px 8px; white-space: pre-line;'
    + ' overflow-wrap: anywhere; background: var(--surface-pop); border: 1px solid var(--border-strong);'
    + ' border-radius: var(--radius-md); color: var(--text-primary); font-family: var(--font-sans);'
    + ' font-size: var(--text-xs); line-height: 16px; position: fixed; pointer-events: none; z-index: 2147483647;';

  constructor({ win, doc }) {
    this._win = win;
    this._doc = doc;
    this._view = null;
    this._host = null;
    this._element = null;
    this._lifted = [];
    this._timer = null;
    this._shown = false;
    this._closedAt = 0;
  }

  install() {
    this._mountLabel();
    this._doc.addEventListener('mouseover', (event) => this._onOver(event));
    this._doc.addEventListener('mouseout', (event) => this._onOut(event));
    for (const type of ['mousedown', 'keydown', 'scroll']) this._doc.addEventListener(type, () => this._dismiss(), true);
    this._win.addEventListener('blur', () => this._dismiss());
    new this._win.MutationObserver(() => this._onTitleChanged())
      .observe(this._doc.body, { attributes: true, attributeFilter: ['title'], subtree: true });
    return this;
  }

  _mountLabel() {
    this._host = this._doc.createElement('div');
    this._doc.body.appendChild(this._host);
    this._view = new ResonantView({ markup: PageTips.MARKUP, state: { tipText: '', tipStyle: '' } }).mount(this._host);
  }

  _onOver(event) {
    const target = event.target;
    const titled = target && target.closest ? target.closest('[title]') : null;
    const inside = this._element && this._element.contains(target);
    if (inside && !(titled && this._element.contains(titled))) return;
    this._leave();
    if (titled) this._enter(titled);
  }

  _onOut(event) {
    if (this._element && !this._element.contains(event.relatedTarget)) this._leave();
  }

  _onTitleChanged() {
    const relifted = this._lifted.filter((entry) => entry.element.hasAttribute('title'));
    if (!relifted.length) return;
    for (const entry of relifted) PageTips._lift(entry);
    if (this._shown) this._show();
  }

  _enter(element) {
    this._element = element;
    this._lifted = PageTips._titledChain(element).map((node) => PageTips._lift({ element: node, text: '' }));
    const warm = Date.now() - this._closedAt < PageTips.WARM_MS;
    this._timer = this._win.setTimeout(() => this._show(), warm ? 0 : PageTips.DELAY_MS);
  }

  _show() {
    this._timer = null;
    const text = this._lifted.length ? this._lifted[0].text : '';
    if (!text || !this._element.isConnected) return;
    this._draw(text, PageTips._style(this._maxWidth(), 0, 0, true));
    const size = this._host.firstElementChild.getBoundingClientRect();
    const { left, top } = this._place(this._element.getBoundingClientRect(), size);
    this._draw(text, PageTips._style(this._maxWidth(), left, top, false));
    this._shown = true;
  }

  _draw(tipText, tipStyle) {
    this._view.state.tipText = tipText;
    this._view.state.tipStyle = tipStyle;
    this._view.flush();
  }

  _maxWidth() {
    return Math.min(PageTips.MAX_WIDTH, this._win.innerWidth - PageTips.MARGIN * 2);
  }

  _place(anchor, size) {
    const margin = PageTips.MARGIN;
    const left = Math.max(margin, Math.min(anchor.left + anchor.width / 2 - size.width / 2, this._win.innerWidth - size.width - margin));
    const below = anchor.bottom + PageTips.GAP;
    const fitsBelow = below + size.height <= this._win.innerHeight - margin;
    const top = fitsBelow ? below : Math.max(margin, anchor.top - PageTips.GAP - size.height);
    return { left: Math.round(left), top: Math.round(top) };
  }

  _dismiss() {
    if (this._timer) { this._win.clearTimeout(this._timer); this._timer = null; }
    if (!this._shown) return;
    this._shown = false;
    this._closedAt = Date.now();
    this._draw('', '');
  }

  _leave() {
    if (!this._element) return;
    this._dismiss();
    for (const { element, text } of this._lifted) {
      if (text && !element.hasAttribute('title')) element.setAttribute('title', text);
    }
    this._element = null;
    this._lifted = [];
  }

  static _titledChain(element) {
    const chain = [];
    for (let node = element; node; node = node.parentElement && node.parentElement.closest('[title]')) chain.push(node);
    return chain;
  }

  static _lift(entry) {
    entry.text = entry.element.getAttribute('title') || '';
    entry.element.removeAttribute('title');
    return entry;
  }

  static _style(maxWidth, left, top, measuring) {
    return `${PageTips.RULES} left: ${left}px; top: ${top}px; max-width: ${maxWidth}px;${measuring ? ' visibility: hidden;' : ''}`;
  }
}
