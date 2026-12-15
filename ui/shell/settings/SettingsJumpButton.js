import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class SettingsJumpButton {
  static HOST_ID = 'settingsJumpBtn';

  constructor({ openPalette, isShortcutOn = null, doc = document }) {
    this._open = openPalette;
    this._isShortcutOn = isShortcutOn;
    this._doc = doc;
    this._view = new ResonantView({
      state: { available: false, shortcutOn: true },
      handlers: { open: () => this._open() },
    });
  }

  install() {
    const host = this._doc.getElementById(SettingsJumpButton.HOST_ID);
    if (!host || typeof this._open !== 'function') return false;
    this._view.mount(host);
    this._view.state.available = true;
    this._view.flush();
    this._doc.addEventListener('settings:open', () => { this._syncKeys(); });
    const toggle = this._doc.getElementById('gsPaletteShift');
    if (toggle) toggle.addEventListener('change', (event) => { this._showKeys(event.target.checked); });
    this._syncKeys();
    return true;
  }

  _showKeys(on) {
    this._view.state.shortcutOn = on;
    this._view.flush();
  }

  async _syncKeys() {
    if (typeof this._isShortcutOn !== 'function') return;
    try { this._showKeys((await this._isShortcutOn()) !== false); } catch (_) {}
  }
}
