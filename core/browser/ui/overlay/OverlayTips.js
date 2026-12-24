import ToolbarTips from '../../../../ui/shell/nav/ToolbarTips.js';

export default class OverlayTips {
  static MARGIN = 4;

  static SOURCES = {
    tip: ['title', 'label'],
    tipPath: ['path', null],
    tipMessage: ['message', 'message'],
    tipName: ['name', null],
  };

  static FIXED = { 'notif-minimise': 'Minimise (Esc)', 'setup-open': 'See what this does' };

  constructor(win, layer) {
    this._win = win;
    this._layer = layer;
    this._element = null;
    this._text = '';
    this._timer = null;
    this._shown = false;
    this._closedAt = 0;
  }

  attach(doc) {
    doc.addEventListener('mousedown', () => this.hide(), true);
    doc.addEventListener('keydown', () => this.hide(), true);
    return this;
  }

  handlers() {
    const fromRow = Object.fromEntries(Object.entries(OverlayTips.SOURCES).map(([name, [textProp, shownProp]]) => [
      name, (item, event) => this._enter(OverlayTips._rowText(item, textProp, shownProp, event.currentTarget), event.currentTarget),
    ]));
    return {
      ...fromRow,
      tipFixed: (item, event) => this._enter(OverlayTips.FIXED[item && item.action] || '', event.currentTarget),
      tipEnd: (_item, event) => this._leave(event.currentTarget),
    };
  }

  hide() {
    this._clearTimer();
    this._element = null;
    if (!this._shown) return;
    this._shown = false;
    this._closedAt = Date.now();
    this._layer.draw({ tipText: '', tipStyle: '' });
  }

  hideIfOrphaned() {
    if (this._element && !this._element.isConnected) this.hide();
  }

  _enter(text, element) {
    this.hide();
    if (!text) return;
    this._element = element;
    this._text = text;
    const warm = Date.now() - this._closedAt < ToolbarTips.WARM_MS;
    this._timer = this._win.setTimeout(() => this._show(), warm ? 0 : ToolbarTips.DELAY_MS);
  }

  _leave(element) {
    if (element === this._element) this.hide();
  }

  _show() {
    this._timer = null;
    if (!this._element) return;
    const maxWidth = this._win.innerWidth - OverlayTips.MARGIN * 2;
    this._layer.draw({ tipText: this._text, tipStyle: OverlayTips._style(maxWidth, 0, 0, true) });
    const size = this._layer.element().getBoundingClientRect();
    const { left, top } = this._place(this._element.getBoundingClientRect(), size);
    this._layer.draw({ tipText: this._text, tipStyle: OverlayTips._style(maxWidth, left, top, false) });
    this._shown = true;
  }

  _place(anchor, size) {
    const margin = OverlayTips.MARGIN;
    const left = Math.max(margin, Math.min(anchor.left + anchor.width / 2 - size.width / 2, this._win.innerWidth - size.width - margin));
    const below = anchor.bottom + ToolbarTips.GAP;
    const fitsBelow = below + size.height <= this._win.innerHeight - margin;
    const top = fitsBelow ? below : Math.max(margin, anchor.top - ToolbarTips.GAP - size.height);
    return { left: Math.round(left), top: Math.round(top) };
  }

  _clearTimer() {
    if (!this._timer) return;
    this._win.clearTimeout(this._timer);
    this._timer = null;
  }

  static _rowText(item, textProp, shownProp, element) {
    const text = item && item[textProp] ? String(item[textProp]) : '';
    if (!text || !shownProp) return text;
    const repeats = text === String(item[shownProp] || '');
    return repeats && !OverlayTips._cutOff(element) ? '' : text;
  }

  static _cutOff(element) {
    return [element, ...element.querySelectorAll('*')]
      .some((node) => node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1);
  }

  static _style(maxWidth, left, top, measuring) {
    return `${ToolbarTips.RULES} position: fixed; left: ${left}px; top: ${top}px; max-width: ${maxWidth}px;`
      + ' white-space: normal; overflow-wrap: anywhere; pointer-events: none; z-index: 10;'
      + (measuring ? ' visibility: hidden;' : '');
  }
}
