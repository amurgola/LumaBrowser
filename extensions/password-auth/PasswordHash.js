const crypto = require('crypto');

class PasswordHash {
  static SALT_BYTES = 16;
  static KEY_BYTES = 32;
  static ENCODING = 'base64';

  static create(password, salt = crypto.randomBytes(PasswordHash.SALT_BYTES)) {
    return { salt: salt.toString(PasswordHash.ENCODING), hash: PasswordHash._derive(password, salt).toString(PasswordHash.ENCODING) };
  }

  static matches(password, record) {
    if (typeof password !== 'string' || !password || !record || !record.salt || !record.hash) return false;
    const expected = Buffer.from(String(record.hash), PasswordHash.ENCODING);
    const given = PasswordHash._derive(password, Buffer.from(String(record.salt), PasswordHash.ENCODING));
    return expected.length === given.length && crypto.timingSafeEqual(expected, given);
  }

  static _derive(password, salt) {
    return crypto.scryptSync(String(password), salt, PasswordHash.KEY_BYTES);
  }
}

module.exports = PasswordHash;
