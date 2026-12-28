const crypto = require('crypto');

class SecretCompare {
  static equal(given, expected) {
    if (typeof given !== 'string' || typeof expected !== 'string') return false;
    const left = Buffer.from(given, 'utf8');
    const right = Buffer.from(expected, 'utf8');
    if (left.length !== right.length) {
      crypto.timingSafeEqual(left, left);
      return false;
    }
    return crypto.timingSafeEqual(left, right);
  }

  static find(entries, given, secretOf) {
    return entries.find((entry) => SecretCompare.equal(given, secretOf(entry))) || null;
  }
}

module.exports = SecretCompare;
