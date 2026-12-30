const VaultSites = require('../../vault/VaultSites');

class HttpAuthLogins {
  constructor(vault) {
    this._vault = vault;
  }

  offersFor(url) {
    const found = this._loginsFor(url);
    if (found.length && this._vault.isLocked()) return { logins: [], locked: true };
    const logins = found.map((login) => ({
      id: login.id, username: login.username || '', host: VaultSites.hostOf(login.origin), related: login.match === 'related',
    }));
    return { logins, locked: false };
  }

  credentials(url, loginId) {
    const login = this._loginsFor(url).find((item) => item.id === loginId);
    if (!login || this._vault.isLocked()) return null;
    this._vault.touchLock();
    try { this._vault.store.recordUse(login.id); } catch (_) {}
    return { username: login.username || '', password: login.password || '' };
  }

  _loginsFor(url) {
    if (!/^https:/i.test(String(url || ''))) return [];
    const store = this._vault.store;
    return store.status().unreadable ? [] : store.loginsFor(url);
  }
}

module.exports = HttpAuthLogins;
