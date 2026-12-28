class PresentedCredential {
  static BEARER = 'bearer';
  static HEADER = 'header';
  static BASIC = 'basic';
  static QUERY = 'query';
  static COOKIE = 'cookie';
  static FORM = 'form';

  constructor({ scheme, secret, username = null }) {
    this.scheme = scheme;
    this.secret = secret;
    this.username = username;
    Object.freeze(this);
  }

  static of(scheme, secret, username = null) {
    if (typeof secret !== 'string' || !secret) return null;
    const name = typeof username === 'string' && username.trim() ? username.trim() : null;
    return new PresentedCredential({ scheme, secret, username: name });
  }

  static from(value) {
    if (value instanceof PresentedCredential) return value;
    return PresentedCredential.of(PresentedCredential.BEARER, typeof value === 'string' ? value.trim() : null);
  }

  get hasUsername() {
    return this.username !== null;
  }
}

module.exports = PresentedCredential;
