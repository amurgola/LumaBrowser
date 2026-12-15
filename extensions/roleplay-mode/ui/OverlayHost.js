export default class OverlayHost {
  constructor(overlayClass, doc = document) {
    this._overlayClass = overlayClass;
    this._doc = doc;
    this._element = null;
    this._view = null;
  }

  open(view) {
    this._closeOthers();
    this._element = this._doc.createElement('div');
    this._element.className = 'luma-modal-overlay ' + this._overlayClass;
    this._element.setAttribute('data-cm-overlay', '');
    this._element.setAttribute('res-onclick', 'res.backdrop');
    this._doc.body.appendChild(this._element);
    this._view = view.mount(this._element);
    return this._element;
  }

  get isOpen() {
    return !!(this._element && this._element.isConnected);
  }

  backdrop(event) {
    if (event && event.target === this._element) this.close();
  }

  close() {
    if (this._view) this._view.unmount();
    if (this._element) this._element.remove();
    this._view = null;
    this._element = null;
  }

  _closeOthers() {
    this._doc.querySelectorAll('.' + this._overlayClass).forEach((element) => element.remove());
    if (this._view) this._view.unmount();
    this._view = null;
  }
}
