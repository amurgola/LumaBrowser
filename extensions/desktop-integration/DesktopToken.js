const crypto = require('crypto');
const CredentialReader = require('../../core/shared/auth/CredentialReader');
const CredentialSource = require('../../core/shared/auth/CredentialSource');
const SecretCompare = require('../../core/shared/auth/SecretCompare');

class DesktopToken {
  static KEY = 'token';
  static PREFIX = 'dsk_';
  static BYTES = 24;
  static HEADER = 'x-luma-desktop-token';
  static SOURCES = [CredentialSource.header(DesktopToken.HEADER), CredentialSource.bearer()];

  constructor(db, { random = () => crypto.randomBytes(DesktopToken.BYTES).toString('hex') } = {}) {
    this._db = db;
    this._random = random;
  }

  get() {
    const stored = this._db.get(DesktopToken.KEY, '');
    if (typeof stored === 'string' && stored.startsWith(DesktopToken.PREFIX)) return stored;
    return this.rotate();
  }

  rotate() {
    const token = DesktopToken.PREFIX + this._random();
    this._db.set(DesktopToken.KEY, token);
    return token;
  }

  matches(headers) {
    const presented = DesktopToken.presented(headers);
    return !!presented && SecretCompare.equal(presented, this.get());
  }

  static presented(headers) {
    return CredentialReader.secretFromHeaders(headers, DesktopToken.SOURCES);
  }
}

module.exports = DesktopToken;
