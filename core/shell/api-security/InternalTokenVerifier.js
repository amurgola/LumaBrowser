const CredentialVerifier = require('../../shared/auth/CredentialVerifier');
const AuthRealm = require('../../shared/auth/AuthRealm');
const AuthType = require('../../shared/auth/AuthType');
const SecretCompare = require('../../shared/auth/SecretCompare');

class InternalTokenVerifier extends CredentialVerifier {
  static ID = 'core.internal-token';
  static PRINCIPAL_ID = 'internal';

  constructor(getToken) {
    super({ id: InternalTokenVerifier.ID, type: AuthType.TOKEN, label: 'LumaBrowser pages', realms: [AuthRealm.API], silent: true });
    this._getToken = getToken;
  }

  verify(presented) {
    if (!SecretCompare.equal(presented.secret, this._getToken())) return null;
    return { id: InternalTokenVerifier.PRINCIPAL_ID, label: this.label, owner: true };
  }
}

module.exports = InternalTokenVerifier;
