const PasswordUsers = require('./PasswordUsers');
const PasswordVerifier = require('./PasswordVerifier');

class PasswordAuthExtension {
  constructor() {
    this._auth = null;
    this._users = null;
  }

  async activate(context) {
    this._auth = context.auth;
    this._users = new PasswordUsers(context.db, { realms: PasswordAuthExtension.realmsOf(context.auth) });
    const verifierId = this._registerVerifier();
    console.log(`password-auth: activated (verifier ${verifierId})`);
    return { users: this._users, verifierId };
  }

  async deactivate() {
    if (this._auth) this._auth.unregisterVerifier();
    this._auth = null;
    this._users = null;
  }

  static realmsOf(auth) {
    return [auth.realms.SHARING, auth.realms.API];
  }

  _registerVerifier() {
    const auth = this._auth;
    return auth.registerVerifier(new PasswordVerifier({ users: this._users, type: auth.types.PASSWORD, realms: PasswordAuthExtension.realmsOf(auth) }));
  }
}

module.exports = PasswordAuthExtension;
