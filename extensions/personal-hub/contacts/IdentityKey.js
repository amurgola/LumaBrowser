class IdentityKey {
  static MAIL = 'mail';
  static SEPARATOR = '|';

  static of(identity) {
    const handle = String((identity && identity.handle) || '');
    if (IdentityKey.isAddress(handle)) return [IdentityKey.MAIL, handle].join(IdentityKey.SEPARATOR);
    return [String((identity && identity.app) || ''), String((identity && identity.contextId) || ''), handle].join(IdentityKey.SEPARATOR);
  }

  static isAddress(handle) {
    return String(handle || '').includes('@');
  }

  static group(identities) {
    const groups = new Map();
    for (const identity of identities || []) {
      const key = IdentityKey.of(identity);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(identity);
    }
    return [...groups].map(([key, rows]) => ({ key, rows }));
  }
}

module.exports = IdentityKey;
