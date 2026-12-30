const crypto = require('crypto');

class RelayAccount {
  static KEY = 'relayAccount';
  static NAME = 'luma';
  static PASSWORD_BYTES = 24;

  constructor(db, { randomBytes = crypto.randomBytes } = {}) {
    this._db = db;
    this._randomBytes = randomBytes;
    this._unsaved = null;
  }

  read() {
    const stored = this._db ? this._db.get(RelayAccount.KEY, null) : this._unsaved;
    if (stored && stored.name && stored.password) return stored;
    return this._create();
  }

  _create() {
    const account = { name: RelayAccount.NAME, password: this._randomBytes(RelayAccount.PASSWORD_BYTES).toString('base64url') };
    if (this._db) this._db.set(RelayAccount.KEY, account); else this._unsaved = account;
    return account;
  }
}

module.exports = RelayAccount;
