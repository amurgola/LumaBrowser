const ContributionRegistry = require('../registry/ContributionRegistry');
const IpClass = require('../net/IpClass');
const AttemptThrottle = require('./AttemptThrottle');
const AuthPrincipal = require('./AuthPrincipal');
const AuthRealm = require('./AuthRealm');
const AuthType = require('./AuthType');
const PresentedCredential = require('./PresentedCredential');

class AuthVerifierRegistry extends ContributionRegistry {
  static ERROR_PREFIX = 'registerVerifier';
  static ENTRY_NOUN = 'verifier';
  static VERIFIED = 'verified';
  static REFUSED = 'refused';
  static THROTTLED = 'throttled';
  static UNKNOWN_CALLER = 'unknown';
  static LOCAL_PATH = /^\/(?![\/\\])\S*$/;
  static QUIET_REFUSALS = 'refusals';

  constructor({ throttle = new AttemptThrottle() } = {}) {
    super();
    this._observers = new Set();
    this._throttle = throttle;
  }

  verify(presented, { realm, req = null, quiet = false } = {}) {
    const credential = PresentedCredential.from(presented);
    if (!credential) return null;
    const context = AuthVerifierRegistry._contextOf(realm, req);
    const locked = this.lockedFor(credential, { req }) > 0;
    const match = this._firstMatch(credential, context, { locked });
    this._countGuess(credential, context, match, locked);
    this._announceOutcome(credential, match, context, { quiet, locked });
    return match ? match.principal : null;
  }

  lockedFor(presented, { req = null } = {}) {
    const credential = PresentedCredential.from(presented);
    if (!credential || !credential.hasUsername) return 0;
    return this._throttle.lockedFor(AuthVerifierRegistry._callerOf(req));
  }

  resolve(subject, context = {}) {
    const verifier = subject ? this._entries.get(subject.verifier) : null;
    if (!verifier || !verifier.resolve) return null;
    if (context.realm && !verifier.realms.includes(context.realm)) return null;
    const fields = AuthVerifierRegistry._guarded(verifier, () => verifier.resolve(subject.id, context));
    return fields ? AuthVerifierRegistry._principal(verifier, fields) : null;
  }

  forRealm(realm) {
    return this._serving(realm).map((verifier) => this._toListed(verifier));
  }

  observe(listener) {
    this._observers.add(listener);
    return () => this._observers.delete(listener);
  }

  _validate(verifier) {
    const prefix = AuthVerifierRegistry.ERROR_PREFIX;
    if (!AuthType.isValid(verifier.type)) throw new Error(`${prefix}: verifier.type must be one of ${AuthType.ALL.join(', ')}`);
    if (verifier.type === AuthType.SSO && typeof verifier.resolve !== 'function') throw new Error(`${prefix}: verifier.resolve(subjectId, context) is required for ${AuthType.SSO}`);
    if (verifier.type !== AuthType.SSO && typeof verifier.verify !== 'function') throw new Error(`${prefix}: verifier.verify(presented, context) is required`);
    if (verifier.signIn && !AuthVerifierRegistry._signIn(verifier.signIn)) throw new Error(`${prefix}: verifier.signIn needs a label and a path on this host such as "/auth/my-addon/start"`);
    if (!AuthVerifierRegistry._realms(verifier.realms).length) throw new Error(`${prefix}: verifier.realms needs at least one of ${AuthRealm.ALL.join(', ')}`);
  }

  _toStored(verifier, id) {
    return {
      type: verifier.type,
      label: String(verifier.label || '').trim() || id,
      realms: AuthVerifierRegistry._realms(verifier.realms),
      silent: verifier.silent === true,
      signIn: AuthVerifierRegistry._signIn(verifier.signIn),
      verify: typeof verifier.verify === 'function' ? (presented, context) => verifier.verify(presented, context) : () => null,
      resolve: typeof verifier.resolve === 'function' ? (subjectId, context) => verifier.resolve(subjectId, context) : null,
    };
  }

  _toListed(verifier) {
    const listed = { id: verifier.id, type: verifier.type, label: verifier.label, realms: verifier.realms.slice() };
    return verifier.signIn ? { ...listed, signIn: { ...verifier.signIn } } : listed;
  }

  _serving(realm) {
    return Array.from(this._entries.values()).filter((verifier) => verifier.realms.includes(realm));
  }

  _firstMatch(credential, context, { locked = false } = {}) {
    for (const verifier of this._serving(context.realm)) {
      if (!AuthType.accepts(verifier.type, credential)) continue;
      if (locked && AuthType.isGuessable(verifier.type)) continue;
      const principal = this._principalFrom(verifier, credential, context);
      if (principal) return { verifier, principal };
    }
    return null;
  }

  _principalFrom(verifier, credential, context) {
    const fields = AuthVerifierRegistry._guarded(verifier, () => verifier.verify(credential, context));
    if (!fields) return null;
    if (!fields.subject) return AuthVerifierRegistry._principal(verifier, fields);
    const principal = this.resolve(fields.subject, context);
    return principal ? Object.freeze({ ...principal, session: fields.session || null }) : null;
  }

  _countGuess(credential, context, match, locked) {
    if (!credential.hasUsername || locked) return;
    const caller = context.ip || AuthVerifierRegistry.UNKNOWN_CALLER;
    if (!match) this._throttle.recordFailure(caller);
    else if (AuthType.isGuessable(match.verifier.type)) this._throttle.recordSuccess(caller);
  }

  _announceOutcome(credential, match, context, { quiet, locked }) {
    if (quiet === true || (match && match.verifier.silent)) return;
    if (!match && quiet === AuthVerifierRegistry.QUIET_REFUSALS) return;
    const refusal = locked ? AuthVerifierRegistry.THROTTLED : AuthVerifierRegistry.REFUSED;
    this._announce(credential, match ? match.principal : null, context, match ? AuthVerifierRegistry.VERIFIED : refusal);
  }

  _announce(credential, principal, context, outcome) {
    const event = {
      outcome,
      scheme: credential.scheme,
      type: principal ? principal.type : null,
      verifier: principal ? principal.verifier : null,
      principal,
      ...context,
    };
    for (const listener of Array.from(this._observers)) {
      try { listener(event); } catch (_) {}
    }
  }

  static _principal(verifier, fields) {
    return AuthPrincipal.create({ ...fields, type: verifier.type, verifier: verifier.id, session: null });
  }

  static _guarded(verifier, call) {
    try {
      return call() || null;
    } catch (error) {
      console.warn(`[auth] verifier "${verifier.id}" failed:`, error && error.message);
      return null;
    }
  }

  static _signIn(signIn) {
    const label = signIn ? String(signIn.label || '').trim() : '';
    const path = signIn ? String(signIn.path || '').trim() : '';
    return label && AuthVerifierRegistry.LOCAL_PATH.test(path) ? { label, path } : null;
  }

  static _realms(realms) {
    return Array.isArray(realms) ? realms.filter((realm) => AuthRealm.isValid(realm)) : [];
  }

  static _callerOf(req) {
    return (req && IpClass.clientIp(req)) || AuthVerifierRegistry.UNKNOWN_CALLER;
  }

  static _contextOf(realm, req) {
    return {
      realm,
      ip: req ? IpClass.clientIp(req) : null,
      method: (req && req.method) || null,
      path: req ? String(req.originalUrl || req.url || '').split('?')[0] || null : null,
    };
  }

  static shared = new AuthVerifierRegistry();
}

module.exports = AuthVerifierRegistry;
