const crypto = require('crypto');
const CredentialReader = require('../../core/shared/auth/CredentialReader');
const CredentialSource = require('../../core/shared/auth/CredentialSource');
const SecretCompare = require('../../core/shared/auth/SecretCompare');

class InboundToken {
  static KEY = 'inboundToken';
  static PREFIX = 'hub_';
  static BYTES = 24;
  static SOURCES = [CredentialSource.header('x-hub-token'), CredentialSource.bearer()];

  constructor(db, { random = () => crypto.randomBytes(InboundToken.BYTES).toString('hex') } = {}) {
    this._db = db;
    this._random = random;
  }

  get() {
    const stored = this._db.get(InboundToken.KEY, '');
    if (typeof stored === 'string' && stored) return stored;
    return this.rotate();
  }

  rotate() {
    const token = InboundToken.PREFIX + this._random();
    this._db.set(InboundToken.KEY, token);
    return token;
  }

  matches(headers) {
    const presented = CredentialReader.secretFromHeaders(headers, InboundToken.SOURCES);
    return !!presented && SecretCompare.equal(presented, this.get());
  }
}

module.exports = InboundToken;
