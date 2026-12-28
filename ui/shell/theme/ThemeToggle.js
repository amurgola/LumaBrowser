import BoundElement from '../app/BoundElement.js';

export default class ThemeToggle {
  static BUTTON_ID = 'themeToggle';

  static LIGHT_QUERY = '(prefers-color-scheme: light)';

  static LABELS = { toLight: 'Switch to light theme', toDark: 'Switch to dark theme' };

  constructor({ doc = document, win = window, api = win.browserSettingsAPI } = {}) {
    this._look = new BoundElement(ThemeToggle.BUTTON_ID, { doc });
    this._scheme = typeof win.matchMedia === 'function' ? win.matchMedia(ThemeToggle.LIGHT_QUERY) : null;
    this._api = api;
  }

  get button() {
    return this._look.el;
  }

  get light() {
    return !!this._scheme && this._scheme.matches;
  }

  install() {
    if (!this.button || !this._scheme) return;
    this.button.addEventListener('click', () => this.toggle());
    this._scheme.addEventListener('change', () => this._draw());
    this._draw();
  }

  async toggle() {
    if (!this._api || !this._api.setDarkMode) return;
    try { await this._api.setDarkMode(this.light); } catch (_) {}
  }

  static label(light) {
    return light ? ThemeToggle.LABELS.toDark : ThemeToggle.LABELS.toLight;
  }

  _draw() {
    this._look.set({ label: ThemeToggle.label(this.light) });
  }
}
