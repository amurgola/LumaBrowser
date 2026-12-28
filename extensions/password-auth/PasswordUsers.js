const crypto = require('crypto');
const PasswordHash = require('./PasswordHash');

class PasswordUsers {
  static KEY = 'users';
  static USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{0,63}$/;
  static MIN_PASSWORD_LENGTH = 8;
  static NAME_MAX_LENGTH = 80;
  static BAD_USERNAME = 'A username is 1 to 64 letters, digits, dots, dashes or underscores, starting with a letter or digit.';
  static TAKEN = 'That username is taken.';
  static SHORT_PASSWORD = `A password needs at least ${PasswordUsers.MIN_PASSWORD_LENGTH} characters.`;
  static BAD_REALMS = 'Choose at least one of the realms a password may open.';
  static UNKNOWN = 'No such user.';

  constructor(db, { realms }) {
    this._db = db;
    this._realms = realms;
  }

  list() {
    return this._read().map((user) => PasswordUsers._publicView(user));
  }

  add({ username, password, name, realms } = {}) {
    const refusal = this._refusalFor(username, password, realms);
    if (refusal) return { success: false, error: refusal };
    const user = this._newUser({ username, password, name, realms });
    this._write([...this._read(), user]);
    return { success: true, user: PasswordUsers._publicView(user) };
  }

  setPassword(id, password) {
    if (!PasswordUsers._isLongEnough(password)) return { success: false, error: PasswordUsers.SHORT_PASSWORD };
    return this._patch(id, (user) => Object.assign(user, PasswordHash.create(password)));
  }

  remove(id) {
    const all = this._read();
    const kept = all.filter((user) => user.id !== id);
    if (kept.length === all.length) return { success: false, error: PasswordUsers.UNKNOWN };
    this._write(kept);
    return { success: true };
  }

  byUsername(username) {
    const wanted = PasswordUsers.cleanUsername(username);
    return this._read().find((user) => user.username === wanted) || null;
  }

  byId(id) {
    return this._read().find((user) => user.id === id) || null;
  }

  static cleanUsername(username) {
    return String(username || '').trim().toLowerCase();
  }

  _refusalFor(username, password, realms) {
    const wanted = PasswordUsers.cleanUsername(username);
    if (!PasswordUsers.USERNAME_PATTERN.test(wanted)) return PasswordUsers.BAD_USERNAME;
    if (this.byUsername(wanted)) return PasswordUsers.TAKEN;
    if (!PasswordUsers._isLongEnough(password)) return PasswordUsers.SHORT_PASSWORD;
    if (realms !== undefined && !this._cleanRealms(realms).length) return PasswordUsers.BAD_REALMS;
    return null;
  }

  _newUser({ username, password, name, realms }) {
    const clean = PasswordUsers.cleanUsername(username);
    return {
      id: crypto.randomUUID(),
      username: clean,
      name: String(name || '').slice(0, PasswordUsers.NAME_MAX_LENGTH).trim() || clean,
      realms: realms === undefined ? [this._realms[0]] : this._cleanRealms(realms),
      createdAt: new Date().toISOString(),
      ...PasswordHash.create(password),
    };
  }

  _cleanRealms(realms) {
    return Array.isArray(realms) ? this._realms.filter((realm) => realms.includes(realm)) : [];
  }

  _patch(id, change) {
    const all = this._read();
    const user = all.find((candidate) => candidate.id === id);
    if (!user) return { success: false, error: PasswordUsers.UNKNOWN };
    change(user);
    this._write(all);
    return { success: true, user: PasswordUsers._publicView(user) };
  }

  _read() {
    const stored = this._db.get(PasswordUsers.KEY, []);
    return Array.isArray(stored) ? stored : [];
  }

  _write(users) {
    this._db.set(PasswordUsers.KEY, users);
  }

  static _isLongEnough(password) {
    return typeof password === 'string' && password.length >= PasswordUsers.MIN_PASSWORD_LENGTH;
  }

  static _publicView({ id, username, name, realms, createdAt }) {
    return { id, username, name, realms: Array.isArray(realms) ? realms.slice() : [], createdAt: createdAt || null };
  }
}

module.exports = PasswordUsers;
