class RecentTabKeys {
  static ENABLED_KEY = 'core.browser.recentTabSwitching';

  constructor({ db, walk }) {
    this._db = db;
    this._walk = walk;
  }

  watchChrome(window, hostId) {
    window.webContents.on('before-input-event', (event, input) => this.handle(hostId, event, input));
  }

  handle(hostId, event, input) {
    if (input.key === 'Control') {
      if (!input.isAutoRepeat) this._walk.end(hostId);
      return false;
    }
    if (!RecentTabKeys._isStep(input) || !this._isEnabled()) return false;
    event.preventDefault();
    this._walk.step(hostId, input.shift ? -1 : 1);
    return true;
  }

  static _isStep(input) {
    return input.type === 'keyDown' && input.key === 'Tab' && !!input.control && !input.alt && !input.meta;
  }

  _isEnabled() {
    return !!this._db && !!this._db.get(RecentTabKeys.ENABLED_KEY, false);
  }
}

module.exports = RecentTabKeys;
