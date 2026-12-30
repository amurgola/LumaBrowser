const crypto = require('crypto');
const SettingsValueStore = require('../../core/database/SettingsValueStore');

class SshHostKeys extends SettingsValueStore {
  static STORAGE_KEY = 'ssh.hostKeys';

  constructor(rawDb) {
    super(rawDb, SshHostKeys.STORAGE_KEY);
  }

  verify(host, port, key) {
    const fingerprint = SshHostKeys.fingerprint(key);
    const saved = this.fingerprintOf(host, port);
    if (!saved) this._remember(host, port, fingerprint);
    const trusted = !saved || saved === fingerprint;
    return { trusted, fingerprint, expected: trusted ? null : saved };
  }

  fingerprintOf(host, port) {
    const record = this._read()[SshHostKeys._hostId(host, port)];
    return record && record.fingerprint ? record.fingerprint : null;
  }

  forget(host, port) {
    const all = this._read();
    const hostId = SshHostKeys._hostId(host, port);
    if (!Object.prototype.hasOwnProperty.call(all, hostId)) return false;
    delete all[hostId];
    this._write(all);
    return true;
  }

  static fingerprint(key) {
    return `SHA256:${crypto.createHash('sha256').update(key).digest('base64').replace(/=+$/, '')}`;
  }

  _remember(host, port, fingerprint) {
    this._write({ ...this._read(), [SshHostKeys._hostId(host, port)]: { fingerprint, addedAt: Date.now() } });
  }

  _emptyValue() {
    return {};
  }

  _hasValidShape(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  static _hostId(host, port) {
    return `${String(host).toLowerCase()}:${port}`;
  }
}

module.exports = SshHostKeys;
