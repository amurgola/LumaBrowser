export default class OverlayInput {
  static RIGHT_BUTTON = 2;

  constructor(api, win, doc) {
    this._api = api;
    this._win = win;
    this._doc = doc;
  }

  attach() {
    this._doc.addEventListener('keydown', (e) => this._onKeyDown(e));
    return this;
  }

  handlers() {
    return {
      press: (item, e) => this._press(item, e),
      context: (item, e) => this._context(item, e),
      hover: (item) => this._hover(item),
      submit: (item, e) => this._submit(item, e),
      submitKey: (item, e) => this._submitKey(item, e),
    };
  }

  _press(item, e) {
    e.preventDefault();
    if (e.button !== OverlayInput.RIGHT_BUTTON) this._send(item, e.button);
  }

  _context(item, e) {
    e.preventDefault();
    this._send(item, OverlayInput.RIGHT_BUTTON);
  }

  _send(item, button) {
    this._api.sendAction({
      action: item.action,
      index: item.index != null ? item.index : null,
      id: item.id != null ? String(item.id) : null,
      url: null,
      value: null,
      button,
    });
  }

  _hover(item) {
    if (item && item.index != null) this._api.sendHover({ index: item.index });
  }

  _submit(item, e) {
    e.preventDefault();
    this._sendDraft(item);
  }

  _submitKey(item, e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    this._sendDraft(item);
  }

  _sendDraft(item) {
    this._api.sendAction({ action: item.submitAction, index: null, id: null, url: null, value: String(item.draft || '') });
  }

  _onKeyDown(e) {
    if (!(e.ctrlKey || e.metaKey) || (e.key !== 'c' && e.key !== 'C')) return;
    const sel = this._win.getSelection();
    if (sel && String(sel)) {
      try { this._doc.execCommand('copy'); } catch (_) {}
    }
  }
}
