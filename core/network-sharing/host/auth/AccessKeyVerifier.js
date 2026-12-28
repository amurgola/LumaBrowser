const CredentialVerifier = require('../../../shared/auth/CredentialVerifier');
const AuthRealm = require('../../../shared/auth/AuthRealm');
const AuthType = require('../../../shared/auth/AuthType');

class AccessKeyVerifier extends CredentialVerifier {
  static ID = 'sharing.access-key';

  constructor(users) {
    super({ id: AccessKeyVerifier.ID, type: AuthType.API_KEY, label: 'Access key', realms: [AuthRealm.SHARING] });
    this._users = users;
  }

  verify(presented) {
    return this._users.credentialFor(presented.secret);
  }
}

module.exports = AccessKeyVerifier;
