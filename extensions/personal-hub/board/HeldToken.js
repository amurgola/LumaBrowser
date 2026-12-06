class HeldToken {
  static SECRET_ID = 'hub:task:held:token';
  static INFO_KEY = 'board.heldToken';

  constructor({ secrets, db, now = () => new Date() }) {
    this._secrets = secrets;
    this._db = db;
    this._now = now;
  }

  hold(token, { accountId = '', account = '', teamId = '' } = {}) {
    this._secrets.set(HeldToken.SECRET_ID, String(token));
    this._db.set(HeldToken.INFO_KEY, { accountId: String(accountId), account: String(account), teamId: String(teamId), heldAt: this._now().toISOString() });
    return this.info();
  }

  info() {
    if (!this._secrets.has(HeldToken.SECRET_ID)) return null;
    const info = this._db.get(HeldToken.INFO_KEY, null);
    const known = info && typeof info === 'object' ? info : {};
    return { accountId: known.accountId || '', account: known.account || '', teamId: known.teamId || '', heldAt: known.heldAt || null };
  }

  token() {
    return this._secrets.get(HeldToken.SECRET_ID) || null;
  }

  clear() {
    this._secrets.delete(HeldToken.SECRET_ID);
    this._db.set(HeldToken.INFO_KEY, null);
  }
}

module.exports = HeldToken;
