const CredentialVerifier = require('../../shared/auth/CredentialVerifier');
const AuthRealm = require('../../shared/auth/AuthRealm');
const AuthType = require('../../shared/auth/AuthType');

class CoreApiKeyVerifier extends CredentialVerifier {
  static ID = 'core.api-key';
  static KIND = 'key';

  constructor(keys) {
    super({ id: CoreApiKeyVerifier.ID, type: AuthType.API_KEY, label: 'API key', realms: [AuthRealm.API, AuthRealm.SHARING, AuthRealm.MCP] });
    this._keys = keys;
  }

  verify(presented) {
    const entry = this._keys.keyEntryFor(presented.secret);
    return entry ? { id: entry.id, label: entry.label, kind: CoreApiKeyVerifier.KIND, owner: true } : null;
  }
}

module.exports = CoreApiKeyVerifier;
