const ContextSurface = require('./ContextSurface');
const AuthVerifierRegistry = require('../../shared/auth/AuthVerifierRegistry');
const AuthRealm = require('../../shared/auth/AuthRealm');
const AuthType = require('../../shared/auth/AuthType');
const PresentedCredential = require('../../shared/auth/PresentedCredential');
const UsageLevel = require('../../shared/auth/UsageLevel');
const ExtensionWebMounts = require('./ExtensionWebMounts');

class AuthSurface extends ContextSurface {
  static ID_PREFIX = 'ext';
  static SESSION_PARAM = 'session';
  static NO_SHARING = 'Network Sharing is not available.';

  constructor({ registry = AuthVerifierRegistry.shared, getUsageLog = () => null, getSharingHost = () => null, mounts = ExtensionWebMounts.shared } = {}) {
    super();
    this._registry = registry;
    this._getUsageLog = getUsageLog;
    this._getSharingHost = getSharingHost;
    this._mounts = mounts;
  }

  get key() {
    return 'auth';
  }

  forExtension(extensionId) {
    return {
      types: AuthSurface._constants(AuthType, ['API_KEY', 'TOKEN', 'BASIC', 'PASSWORD', 'SSO', 'CUSTOM']),
      realms: AuthSurface._constants(AuthRealm, ['API', 'SHARING', 'MCP']),
      schemes: AuthSurface._constants(PresentedCredential, ['BEARER', 'HEADER', 'BASIC', 'QUERY', 'COOKIE', 'FORM']),
      usageLevels: AuthSurface._constants(UsageLevel, ['COUNTS', 'MODELS', 'VERBOSE']),
      registerVerifier: (verifier = {}) => this._register(extensionId, verifier),
      unregisterVerifier: (id) => this._registry.unregister(AuthSurface.verifierId(extensionId, id)),
      mountWebRoutes: (router) => this._mountWebRoutes(extensionId, router),
      webUrl: (path = '') => this._webUrl(extensionId, path),
      issueSession: (session = {}) => this._issueSession(extensionId, session),
      signedInUrl: (token) => `/#${AuthSurface.SESSION_PARAM}=${encodeURIComponent(String(token || ''))}`,
      recordUsage: (principal, delta) => this._recordUsage(principal, delta),
      usageLevel: () => this._usageLevel(),
    };
  }

  static verifierId(extensionId, localId) {
    const local = String(localId || '').trim();
    return local ? `${AuthSurface.ID_PREFIX}.${extensionId}.${local}` : `${AuthSurface.ID_PREFIX}.${extensionId}`;
  }

  _register(extensionId, verifier) {
    const entry = {
      id: AuthSurface.verifierId(extensionId, verifier.id),
      type: verifier.type,
      label: verifier.label,
      realms: verifier.realms,
      signIn: AuthSurface._signIn(extensionId, verifier.signIn),
      verify: typeof verifier.verify === 'function' ? (presented, context) => verifier.verify(presented, context) : undefined,
      resolve: typeof verifier.resolve === 'function' ? (subjectId, context) => verifier.resolve(subjectId, context) : undefined,
    };
    return this._registry.register(entry, extensionId).id;
  }

  static _signIn(extensionId, signIn) {
    if (!signIn) return undefined;
    return { label: signIn.label, path: AuthSurface._pagePath(extensionId, signIn.path) };
  }

  static _pagePath(extensionId, path) {
    const suffix = String(path || '').trim().replace(/^\/+/, '');
    return suffix ? `${ExtensionWebMounts.pathFor(extensionId)}/${suffix}` : ExtensionWebMounts.pathFor(extensionId);
  }

  _mountWebRoutes(extensionId, router) {
    const host = this._getSharingHost();
    if (!host) throw new Error(AuthSurface.NO_SHARING);
    return this._mounts.mount(extensionId, router, host);
  }

  _webUrl(extensionId, path) {
    const host = this._getSharingHost();
    if (!host) throw new Error(AuthSurface.NO_SHARING);
    return `${String(host.getWebBaseUrl()).replace(/\/+$/, '')}${AuthSurface._pagePath(extensionId, path)}`;
  }

  _issueSession(extensionId, { id, verifier, peerHint } = {}) {
    const host = this._getSharingHost();
    if (!host) return { success: false, error: AuthSurface.NO_SHARING };
    return host.issueSession({ verifier: AuthSurface.verifierId(extensionId, verifier), id }, { peerHint });
  }

  _recordUsage(principal, delta) {
    const log = this._getUsageLog();
    if (log) log.record(principal, delta);
  }

  _usageLevel() {
    const log = this._getUsageLog();
    return log ? log.level() : UsageLevel.DEFAULT;
  }

  static _constants(source, names) {
    return Object.freeze(Object.fromEntries(names.map((name) => [name, source[name]])));
  }
}

module.exports = AuthSurface;
