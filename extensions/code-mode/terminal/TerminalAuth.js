const CoreRequire = require('../CoreRequire');

const IpClass = CoreRequire.require('shared/net/IpClass');
const CredentialReader = CoreRequire.require('shared/auth/CredentialReader');
const CredentialSource = CoreRequire.require('shared/auth/CredentialSource');

class TerminalAuth {
  static SOURCES = [CredentialSource.query('token'), CredentialSource.bearer()];

  static authorize(req, handshake) {
    if (!IpClass.isLoopbackIp(req.socket && req.socket.remoteAddress)) return { ok: false, reason: 'not loopback' };
    if (!handshake || typeof handshake.verify !== 'function') return { ok: false, reason: 'no handshake' };
    if (!handshake.verify(TerminalAuth.tokenFrom(req))) return { ok: false, reason: 'bad token' };
    return { ok: true };
  }

  static tokenFrom(req) {
    return CredentialReader.secret(req, TerminalAuth.SOURCES) || '';
  }
}

module.exports = TerminalAuth;
