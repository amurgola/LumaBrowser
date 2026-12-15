import BoundElement from '../app/BoundElement.js';

export default class WindowControls {
  static MAXIMIZED_GLYPH = '#i-win-restore';

  static RESTORED_GLYPH = '#i-win-max';

  constructor() {
    this._maxBtn = new BoundElement('winMaximize');
  }

  install() {
    const api = window.windowAPI;
    if (!api) return;
    this._wireButton('winMinimize', () => api.minimize());
    this._wireButton('winMaximize', () => api.toggleMaximize());
    this._wireButton('winClose', () => api.close());
    api.onStateChange((state) => this._applyState(state));
  }

  _wireButton(id, action) {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', action);
  }

  _applyState(state) {
    const maximized = !!(state && state.maximized);
    this._maxBtn.set({
      glyph: maximized ? WindowControls.MAXIMIZED_GLYPH : WindowControls.RESTORED_GLYPH,
      label: maximized ? 'Restore' : 'Maximize',
    });
    document.body.classList.toggle('window-maximized', maximized);
  }
}
