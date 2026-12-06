class HubSettingsOpener {
  static TAB = 'personal-hub';
  static CHANNEL = 'tab-view:accelerator';
  static TRACKER_FORM = '#ext-hub-tsAdd';
  static CONNECTIONS = '#ext-hub-connList';

  static accountCalendars({ provider, partition, authUser = null }) {
    const key = [provider, partition, authUser == null ? '' : authUser].join('|');
    return `[data-account="${key.replace(/["\\]/g, '\\$&')}"]`;
  }

  constructor({ browser = null } = {}) {
    this._browser = browser;
  }

  open(selector) {
    const win = this._window();
    if (!win) return false;
    win.webContents.send(HubSettingsOpener.CHANNEL, { action: 'palette-reveal', target: { surface: 'shell', tab: HubSettingsOpener.TAB, selector } });
    return true;
  }

  _window() {
    try {
      const win = this._browser && typeof this._browser.getMainWindow === 'function' ? this._browser.getMainWindow() : null;
      return win && !win.isDestroyed() ? win : null;
    } catch (_) {
      return null;
    }
  }
}

module.exports = HubSettingsOpener;
