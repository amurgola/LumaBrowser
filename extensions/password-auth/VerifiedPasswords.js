const crypto = require('crypto');

class VerifiedPasswords {
  static DIGEST = 'sha256';

  constructor({ key = crypto.randomBytes(32) } = {}) {
    this._key = key;
    this._proved = new Map();
  }

  remembers(user, password) {
    const proof = this._proved.get(user.id);
    if (!proof || proof.hash !== user.hash) return false;
    const given = this._digest(user, password);
    return proof.digest.length === given.length && crypto.timingSafeEqual(proof.digest, given);
  }

  remember(user, password) {
    this._proved.set(user.id, { hash: user.hash, digest: this._digest(user, password) });
  }

  _digest(user, password) {
    return crypto.createHmac(VerifiedPasswords.DIGEST, this._key).update(`${user.id}\n${password}`).digest();
  }
}

module.exports = VerifiedPasswords;
