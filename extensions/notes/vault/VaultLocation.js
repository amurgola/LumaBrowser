const os = require('os');
const path = require('path');

class VaultLocation {
  static SETTING = 'vaultFolder';
  static DEFAULT_NAME = 'Notes';

  constructor({ db = null, userDataDir = VaultLocation.userDataDir() } = {}) {
    this._db = db;
    this._userDataDir = userDataDir;
  }

  folder() {
    const chosen = this._db ? this._db.get(VaultLocation.SETTING, null) : null;
    if (typeof chosen === 'string' && path.isAbsolute(chosen)) return chosen;
    return path.join(this._userDataDir, VaultLocation.DEFAULT_NAME);
  }

  static userDataDir() {
    try {
      const { app } = require('electron');
      if (app && typeof app.getPath === 'function') return app.getPath('userData');
    } catch (_) {}
    return path.join(os.tmpdir(), 'lumabrowser');
  }
}

module.exports = VaultLocation;
