const SessionTabs = require('../../browser/tab-view/SessionTabs');
const LinuxAutostart = require('./LinuxAutostart');

class StartupSettings {
  static START_HIDDEN_KEY = 'core.app.startHidden';
  static KEPT_KEY = 'core.app.loginItemKept';
  static HIDDEN_ARG = '--hidden';

  constructor({ db, app }) {
    this._db = db;
    this._app = app;
  }

  static forApp({ db, app, platform = process.platform }) {
    return new StartupSettings({ db, app: platform === 'linux' ? new LinuxAutostart({ app }) : app });
  }

  getRunOnStartup() {
    return [true, false].some((hidden) => this._app.getLoginItemSettings({ args: this._loginArgs(hidden) }).openAtLogin);
  }

  setRunOnStartup(enabled) {
    this._db.set(StartupSettings.KEPT_KEY, false);
    this._applyLoginItem(enabled, this._startHidden());
    return { success: true };
  }

  keepAtLogin(needed) {
    if (needed && !this.getRunOnStartup()) {
      this._applyLoginItem(true, this._startHidden());
      this._db.set(StartupSettings.KEPT_KEY, true);
    } else if (!needed && this._db.get(StartupSettings.KEPT_KEY, false)) {
      this._db.set(StartupSettings.KEPT_KEY, false);
      this._applyLoginItem(false, this._startHidden());
    }
    return { success: true };
  }

  getConfig() {
    return { openAtLogin: !!this.getRunOnStartup(), startHidden: !!this._startHidden(), restoreTabs: !!this._restoreTabs() };
  }

  setStartHidden(hidden) {
    this._db.set(StartupSettings.START_HIDDEN_KEY, !!hidden);
    if (this.getRunOnStartup()) this._applyLoginItem(true, !!hidden);
    return { success: true };
  }

  setRestoreTabs(enabled) {
    this._db.set(SessionTabs.ENABLED_KEY, !!enabled);
    return { success: true };
  }

  _startHidden() {
    return this._db.get(StartupSettings.START_HIDDEN_KEY, true);
  }

  _restoreTabs() {
    return this._db.get(SessionTabs.ENABLED_KEY, false);
  }

  _applyLoginItem(enabled, hidden) {
    this._app.setLoginItemSettings({ openAtLogin: !!enabled, args: this._loginArgs(hidden) });
  }

  _loginArgs(hidden) {
    return hidden ? [StartupSettings.HIDDEN_ARG] : [];
  }
}

module.exports = StartupSettings;
