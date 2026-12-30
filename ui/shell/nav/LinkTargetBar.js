import BoundElement from '../app/BoundElement.js';
import LinkAddress from './LinkAddress.js';

export default class LinkTargetBar {
  static CLEAR_DELAY_MS = 120;

  constructor({ doc = document, api = window.tabAPI } = {}) {
    this._api = api;
    this._bar = new BoundElement('linkTarget', { doc });
    this._clearTimer = null;
  }

  install() {
    if (!this._bar.el || !this._api || typeof this._api.onLinkTarget !== 'function') return;
    this._api.onLinkTarget(({ url }) => this.show(url));
  }

  show(url) {
    clearTimeout(this._clearTimer);
    if (url) this._draw(url);
    else this._clearTimer = setTimeout(() => this._draw(''), LinkTargetBar.CLEAR_DELAY_MS);
  }

  _draw(url) {
    this._bar.set(LinkAddress.partsOf(url));
  }
}
