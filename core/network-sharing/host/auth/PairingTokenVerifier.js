const CredentialVerifier = require('../../../shared/auth/CredentialVerifier');
const AuthRealm = require('../../../shared/auth/AuthRealm');
const AuthType = require('../../../shared/auth/AuthType');

class PairingTokenVerifier extends CredentialVerifier {
  static ID = 'sharing.pairing-token';
  static KIND = 'device';

  constructor(tokens) {
    super({ id: PairingTokenVerifier.ID, type: AuthType.TOKEN, label: 'Paired device', realms: [AuthRealm.SHARING] });
    this._tokens = tokens;
  }

  verify(presented) {
    const entry = this._tokens.verify(presented.secret);
    if (!entry) return null;
    if (entry.subject) return { subject: entry.subject, session: entry.id };
    return { id: entry.id, label: entry.label, peerHint: entry.peerHint, kind: PairingTokenVerifier.KIND };
  }
}

module.exports = PairingTokenVerifier;
