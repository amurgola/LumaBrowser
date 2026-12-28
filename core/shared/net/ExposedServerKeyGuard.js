const CredentialReader = require('../auth/CredentialReader');
const CredentialSource = require('../auth/CredentialSource');
const PresentedCredential = require('../auth/PresentedCredential');
const LoopbackRequestGuard = require('./LoopbackRequestGuard');

class ExposedServerKeyGuard {
  static QUERY_PARAMETER = 'token';

  static SOURCE_HEADER = 'header';

  static SOURCE_BASIC = 'basic';

  static SOURCE_QUERY = 'query';

  static SOURCES = [
    CredentialSource.bearer(),
    CredentialSource.header('x-api-key'),
    CredentialSource.basic(),
    CredentialSource.query(ExposedServerKeyGuard.QUERY_PARAMETER),
  ];

  static SOURCE_BY_SCHEME = {
    [PresentedCredential.BASIC]: ExposedServerKeyGuard.SOURCE_BASIC,
    [PresentedCredential.QUERY]: ExposedServerKeyGuard.SOURCE_QUERY,
  };

  static UNAUTHORIZED = 401;

  static FORBIDDEN = 403;

  static NO_KEY_CONFIGURED = 'Binding to a network address needs an API key. Create one in Settings > API & MCP, '
    + 'or bind to 127.0.0.1.';

  static KEY_REFUSED = 'Invalid or missing API key. Send it as Authorization: Bearer <key>, X-Api-Key: <key>, '
    + 'Basic auth with the key as the password, or ?token=<key>.';

  static isExposed(bindHost) {
    const name = LoopbackRequestGuard.hostnameOf(String(bindHost == null ? '' : bindHost).trim());
    return !LoopbackRequestGuard.LOOPBACK_NAMES.includes(name);
  }

  static startRefusal(bindHost, apiSecurity) {
    if (!ExposedServerKeyGuard.isExposed(bindHost)) return null;
    return ExposedServerKeyGuard._hasAnyKey(apiSecurity) ? null : ExposedServerKeyGuard.NO_KEY_CONFIGURED;
  }

  static refusal(req, bindHost, apiSecurity) {
    if (!ExposedServerKeyGuard.isExposed(bindHost)) return ExposedServerKeyGuard._loopbackRefusal(req, bindHost);
    if (ExposedServerKeyGuard._keyAccepted(req, apiSecurity)) return null;
    return { status: ExposedServerKeyGuard.UNAUTHORIZED, reason: ExposedServerKeyGuard.KEY_REFUSED };
  }

  static presentedKey(req) {
    const presented = CredentialReader.read(req || {}, ExposedServerKeyGuard.SOURCES);
    if (!presented) return null;
    const key = presented.secret.trim();
    return key ? { key, source: ExposedServerKeyGuard.SOURCE_BY_SCHEME[presented.scheme] || ExposedServerKeyGuard.SOURCE_HEADER } : null;
  }

  static queryKeyToCarry(req, bindHost) {
    if (!ExposedServerKeyGuard.isExposed(bindHost)) return null;
    const presented = ExposedServerKeyGuard.presentedKey(req);
    return presented && presented.source === ExposedServerKeyGuard.SOURCE_QUERY ? presented.key : null;
  }

  static routedUrl(req, bindHost) {
    const url = String((req && req.url) || '');
    if (!ExposedServerKeyGuard.isExposed(bindHost)) return url;
    const queryStart = url.indexOf('?');
    if (queryStart < 0) return url;
    const kept = url.slice(queryStart + 1).split('&').filter((part) => !ExposedServerKeyGuard._isTokenPart(part));
    return kept.length ? `${url.slice(0, queryStart)}?${kept.join('&')}` : url.slice(0, queryStart);
  }

  static _loopbackRefusal(req, bindHost) {
    const reason = LoopbackRequestGuard.refusal(req, bindHost);
    return reason ? { status: ExposedServerKeyGuard.FORBIDDEN, reason } : null;
  }

  static _keyAccepted(req, apiSecurity) {
    const presented = ExposedServerKeyGuard.presentedKey(req);
    return !!(presented && apiSecurity && apiSecurity.isValidKey(presented.key));
  }

  static _hasAnyKey(apiSecurity) {
    if (!apiSecurity || typeof apiSecurity.getConfig !== 'function') return false;
    const keys = apiSecurity.getConfig().apiKeys;
    return Array.isArray(keys) && keys.length > 0;
  }

  static _isTokenPart(part) {
    const name = part.split('=')[0];
    try {
      return decodeURIComponent(name) === ExposedServerKeyGuard.QUERY_PARAMETER;
    } catch (_) {
      return name === ExposedServerKeyGuard.QUERY_PARAMETER;
    }
  }
}

module.exports = ExposedServerKeyGuard;
