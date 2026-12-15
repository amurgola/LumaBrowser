import ResonantView from '../../resonant/ResonantView.js';

export default class SetupJumpButton {
  constructor({ api, doc = document }) {
    this._api = api || null;
    this._doc = doc;
    this._view = null;
  }

  start() {
    const button = this._doc.getElementById('setupJumpBtn');
    const palette = this._api && this._api.palette;
    if (!button || !palette || typeof palette.toggle !== 'function') return false;
    this._view = this._mount(button, palette);
    this._syncKeys(palette);
    return true;
  }

  settled() {
    if (!this._view) return Promise.resolve();
    this._view.flush();
    return this._view.settled();
  }

  _mount(button, palette) {
    button.setAttribute('res-attr', '{ hidden: !shown }');
    button.setAttribute('res-onclick', 'res.open');
    const keys = button.querySelector('[data-jump-keys]');
    if (keys) keys.setAttribute('res-attr', '{ hidden: !keysShown }');
    const view = new ResonantView({
      state: { shown: true, keysShown: true },
      handlers: { open: () => { palette.toggle().catch(() => {}); } },
    }).mount(button);
    view.flush();
    return view;
  }

  async _syncKeys(palette) {
    if (typeof palette.doubleShift !== 'function') return;
    try {
      const result = await palette.doubleShift();
      this._view.set({ keysShown: !(result && result.success && result.enabled === false) });
    } catch (_) {}
  }
}
