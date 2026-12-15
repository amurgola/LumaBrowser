import ResonantView from '../resonant/ResonantView.js';

export default class ImageModal {
  static OVERLAY = 'img-modal-wrap';

  constructor() {
    this.wrap = null;
    this.view = null;
    this._host = null;
    this._onKey = (event) => { if (event.key === 'Escape' && this._isTopmost()) this.close(); };
  }

  _isTopmost() {
    const overlays = document.querySelectorAll(`.${ImageModal.OVERLAY}`);
    return overlays[overlays.length - 1] === this.wrap;
  }

  isOpen() {
    return !!this.wrap;
  }

  show(spec) {
    const { markup, templates, state, handlers, transforms } = spec;
    this._host = document.createElement('div');
    document.body.appendChild(this._host);
    this.view = new ResonantView({
      markup: `<div class="luma-modal-overlay ${ImageModal.OVERLAY}" res-onclick="res.backdrop">${markup}</div>`,
      templates,
      transforms,
      state: { error: '', ...state },
      handlers: {
        backdrop: (_item, event) => { if (event.target === event.currentTarget) this.close(); },
        close: () => this.close(),
        ...handlers,
      },
    }).mount(this._host);
    this.wrap = this._host.firstElementChild;
    document.addEventListener('keydown', this._onKey);
    return this.view;
  }

  close() {
    document.removeEventListener('keydown', this._onKey);
    if (this.view) this.view.unmount();
    if (this._host) this._host.remove();
    this._host = null;
    this.view = null;
    this.wrap = null;
  }

  setError(message) {
    if (this.view) this.view.state.error = message || '';
  }

  settled() {
    return this.view ? this.view.settled() : Promise.resolve();
  }

  static errorLine(classes, tag = 'span') {
    return `<${tag} class="${classes} img-modal-err" res="error" res-style="error ? 'bad' : ''"></${tag}>`;
  }
}
