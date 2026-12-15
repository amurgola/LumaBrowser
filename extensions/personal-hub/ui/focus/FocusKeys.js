export default class FocusKeys {
  static TEXT_FIELDS = ['INPUT', 'TEXTAREA', 'SELECT'];

  constructor({ doc, keysNow, onAny = () => {} }) {
    this._doc = doc;
    this._keysNow = keysNow;
    this._onAny = onAny;
    this._listener = (event) => this._handle(event);
  }

  install() {
    this._doc.addEventListener('keydown', this._listener);
    return () => this._doc.removeEventListener('keydown', this._listener);
  }

  _handle(event) {
    this._onAny();
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target || {};
    const inField = FocusKeys.TEXT_FIELDS.includes(target.tagName);
    if (inField && event.key !== 'Escape') return;
    if (event.key === 'Enter' && target.tagName === 'BUTTON') return;
    const map = this._keysNow() || {};
    const handler = map[event.key] || map[String(event.key || '').toLowerCase()];
    if (!handler) return;
    event.preventDefault();
    handler();
  }
}
