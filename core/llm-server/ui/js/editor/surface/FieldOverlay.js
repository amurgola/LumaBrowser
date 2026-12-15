const TEXT_STYLES = [
  'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontVariant', 'letterSpacing', 'lineHeight', 'textTransform',
  'wordSpacing', 'tabSize', 'textAlign', 'textIndent', 'direction', 'paddingTop', 'paddingBottom', 'paddingLeft',
  'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
];
const LAYERS = '.pe-mirror, .pe-marks, .pe-preview';

export default class FieldOverlay {
  constructor(host, field) {
    this._host = host;
    this._field = field;
    this._observer = null;
  }

  start() {
    this._host.classList.add('pe-overlay');
    this.sync();
    const view = this._host.ownerDocument.defaultView;
    if (view && typeof view.ResizeObserver === 'function') {
      this._observer = new view.ResizeObserver(() => this.sync());
      this._observer.observe(this._field);
    }
  }

  stop() {
    if (this._observer) this._observer.disconnect();
    this._observer = null;
  }

  sync() {
    const field = this._field;
    const style = this._host.ownerDocument.defaultView.getComputedStyle(field);
    Object.assign(this._host.style, {
      left: `${field.offsetLeft}px`, top: `${field.offsetTop}px`, width: `${field.offsetWidth}px`, height: `${field.offsetHeight}px`,
    });
    const layout = FieldOverlay._layoutOf(field, style);
    for (const layer of this._host.querySelectorAll(LAYERS)) Object.assign(layer.style, layout);
  }

  static _layoutOf(field, style) {
    const layout = {};
    for (const name of TEXT_STYLES) layout[name] = style[name];
    const px = (name) => parseFloat(style[name]) || 0;
    const scrollbar = Math.max(0, field.offsetWidth - field.clientWidth - px('borderLeftWidth') - px('borderRightWidth'));
    layout.paddingRight = `${px('paddingRight') + scrollbar}px`;
    if (field.tagName === 'TEXTAREA') return { ...layout, whiteSpace: 'pre-wrap', overflowWrap: 'break-word' };
    const lineHeight = field.clientHeight - px('paddingTop') - px('paddingBottom');
    return { ...layout, whiteSpace: 'pre', lineHeight: lineHeight > 0 ? `${lineHeight}px` : style.lineHeight };
  }
}
