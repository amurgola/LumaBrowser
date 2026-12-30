export default class ToolbarTips {
  static DELAY_MS = 450;
  static WARM_MS = 300;
  static GAP = 6;
  static HEIGHT = 26;
  static SAY_MS = 4000;
  static RULES = 'display: inline-block; box-sizing: border-box; padding: 4px 8px; white-space: nowrap;'
    + ' background: var(--surface-pop); border: 1px solid var(--border-strong); border-radius: var(--radius-md);'
    + ' color: var(--text-primary); font-family: var(--font-sans); font-size: var(--text-xs); line-height: 16px;';

  constructor({ host, container = null, above = false }) {
    this._host = host;
    this._container = container;
    this._above = above;
    this._element = null;
    this._text = '';
    this._timer = null;
    this._closedAt = 0;
  }

  install() {
    this._container = this._container || document.querySelector('.toolbar');
    if (!this._container) return;
    this._container.addEventListener('mouseover', (e) => this._onOver(e));
    this._container.addEventListener('mouseout', (e) => this._onOut(e));
    this._container.addEventListener('mouseleave', () => this._leave());
    this._container.addEventListener('mousedown', () => this._dismiss(), true);
    document.addEventListener('keydown', () => this._dismiss(), true);
    new MutationObserver(() => this._onTitleChanged()).observe(this._container, { attributes: true, attributeFilter: ['title'], subtree: true });
  }

  say(element, text) {
    if (!this._draw(element, text)) return;
    setTimeout(() => this._host.hideTip(), ToolbarTips.SAY_MS);
  }

  _onOver(event) {
    if (this._element && this._element.contains(event.target)) return;
    this._leave();
    const element = event.target.closest('[title]');
    if (element && this._container.contains(element)) this._enter(element);
  }

  _onOut(event) {
    if (this._element && !this._element.contains(event.relatedTarget)) this._leave();
  }

  _onTitleChanged() {
    if (!this._element || !this._element.hasAttribute('title')) return;
    const showing = this._host.isTipShown();
    this._lift(this._element);
    if (showing) this._show();
  }

  _enter(element) {
    this._element = element;
    this._lift(element);
    const warm = Date.now() - this._closedAt < ToolbarTips.WARM_MS;
    this._timer = setTimeout(() => this._show(), warm ? 0 : ToolbarTips.DELAY_MS);
  }

  _lift(element) {
    this._text = element.getAttribute('title') || '';
    element.removeAttribute('title');
  }

  _show() {
    this._timer = null;
    if (this._element && this._text) this._draw(this._element, this._text);
  }

  _draw(element, text) {
    const rect = element.getBoundingClientRect();
    const width = this._measure(text);
    return this._host.showTip({
      surface: { kind: 'tip', key: 'tip', text, rules: ToolbarTips.RULES },
      x: Math.round(rect.left + rect.width / 2 - width / 2),
      y: Math.round(this._above ? rect.top - ToolbarTips.GAP - ToolbarTips.HEIGHT : rect.bottom + ToolbarTips.GAP),
      width,
      estHeight: ToolbarTips.HEIGHT,
    });
  }

  _measure(text) {
    const probe = document.createElement('span');
    probe.style.cssText = `${ToolbarTips.RULES} position: fixed; left: -9999px; top: 0; visibility: hidden;`;
    probe.textContent = text;
    document.body.appendChild(probe);
    const width = Math.ceil(probe.getBoundingClientRect().width) + 1;
    probe.remove();
    return width;
  }

  _dismiss() {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
    if (!this._host.isTipShown()) return;
    this._host.hideTip();
    this._closedAt = Date.now();
  }

  _leave() {
    if (!this._element) return;
    this._dismiss();
    const element = this._element;
    this._element = null;
    if (this._text && !element.hasAttribute('title')) element.setAttribute('title', this._text);
  }
}
