const PresentedCredential = require('./PresentedCredential');

class CredentialSource {
  static BEARER_PATTERN = /^Bearer\s+(.+)$/i;
  static BASIC_PATTERN = /^Basic\s+(\S+)$/i;
  static PLACEHOLDER_ORIGIN = 'http://localhost';

  constructor(scheme, name = null) {
    this.scheme = scheme;
    this.name = name;
    Object.freeze(this);
  }

  static bearer() {
    return new CredentialSource(PresentedCredential.BEARER);
  }

  static header(name) {
    return new CredentialSource(PresentedCredential.HEADER, String(name).toLowerCase());
  }

  static basic() {
    return new CredentialSource(PresentedCredential.BASIC);
  }

  static query(name) {
    return new CredentialSource(PresentedCredential.QUERY, String(name));
  }

  static cookie(name) {
    return new CredentialSource(PresentedCredential.COOKIE, String(name));
  }

  read(req) {
    const headers = (req && req.headers) || {};
    switch (this.scheme) {
      case PresentedCredential.BEARER: return CredentialSource._bearer(headers.authorization);
      case PresentedCredential.HEADER: return CredentialSource._named(this.scheme, headers[this.name]);
      case PresentedCredential.BASIC: return CredentialSource._basic(headers.authorization);
      case PresentedCredential.QUERY: return CredentialSource._named(this.scheme, CredentialSource._queryValue(req, this.name));
      case PresentedCredential.COOKIE: return CredentialSource._cookie(headers.cookie, this.name);
      default: return null;
    }
  }

  static _bearer(authorization) {
    if (typeof authorization !== 'string') return null;
    const match = CredentialSource.BEARER_PATTERN.exec(authorization.trim());
    return match ? PresentedCredential.of(PresentedCredential.BEARER, match[1].trim()) : null;
  }

  static _named(scheme, value) {
    return typeof value === 'string' ? PresentedCredential.of(scheme, value.trim()) : null;
  }

  static _basic(authorization) {
    if (typeof authorization !== 'string') return null;
    const match = CredentialSource.BASIC_PATTERN.exec(authorization.trim());
    if (!match) return null;
    const decoded = Buffer.from(match[1], 'base64').toString('utf8');
    const separator = decoded.indexOf(':');
    if (separator < 0) return null;
    return PresentedCredential.of(PresentedCredential.BASIC, decoded.slice(separator + 1), decoded.slice(0, separator));
  }

  static _queryValue(req, name) {
    const parsed = req && req.query;
    if (parsed && typeof parsed === 'object' && parsed[name] !== undefined) return CredentialSource._firstText(parsed[name]);
    try {
      return new URL(String((req && req.url) || ''), CredentialSource.PLACEHOLDER_ORIGIN).searchParams.get(name);
    } catch (_) {
      return null;
    }
  }

  static _firstText(value) {
    const first = Array.isArray(value) ? value[0] : value;
    return typeof first === 'string' ? first : null;
  }

  static _cookie(header, name) {
    if (typeof header !== 'string') return null;
    const pair = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
    if (!pair) return null;
    return PresentedCredential.of(PresentedCredential.COOKIE, CredentialSource._decoded(pair.slice(name.length + 1)));
  }

  static _decoded(value) {
    try {
      return decodeURIComponent(value);
    } catch (_) {
      return value;
    }
  }
}

module.exports = CredentialSource;
