const PasswordHash = require('./PasswordHash');
const VerifiedPasswords = require('./VerifiedPasswords');

class PasswordVerifier {
  static LABEL = 'Username and password';
  static KIND = 'person';
  static DECOY_PASSWORD = 'no user has this record';

  constructor({ users, type, realms, verified = new VerifiedPasswords() }) {
    this._users = users;
    this._verified = verified;
    this.type = type;
    this.label = PasswordVerifier.LABEL;
    this.realms = realms;
  }

  verify(presented, context = {}) {
    const user = this._users.byUsername(presented.username);
    if (!user || !PasswordVerifier._serves(user, context.realm)) return this._refuseUnknown(presented.secret);
    return this._passwordMatches(user, presented.secret) ? PasswordVerifier._principalFields(user) : null;
  }

  resolve(userId, context = {}) {
    const user = this._users.byId(userId);
    return user && PasswordVerifier._serves(user, context.realm) ? PasswordVerifier._principalFields(user) : null;
  }

  _refuseUnknown(password) {
    this._decoy = this._decoy || PasswordHash.create(PasswordVerifier.DECOY_PASSWORD);
    PasswordHash.matches(password, this._decoy);
    return null;
  }

  _passwordMatches(user, password) {
    if (this._verified.remembers(user, password)) return true;
    if (!PasswordHash.matches(password, user)) return false;
    this._verified.remember(user, password);
    return true;
  }

  static _serves(user, realm) {
    return Array.isArray(user.realms) && user.realms.includes(realm);
  }

  static _principalFields(user) {
    return { id: user.id, label: user.name, kind: PasswordVerifier.KIND, user: true };
  }
}

module.exports = PasswordVerifier;
