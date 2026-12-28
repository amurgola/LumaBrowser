const AuthPrincipal = require('../../shared/auth/AuthPrincipal');
const AuthRealm = require('../../shared/auth/AuthRealm');
const AuthType = require('../../shared/auth/AuthType');
const PresentedCredential = require('../../shared/auth/PresentedCredential');
const SharingUsers = require('./SharingUsers');

class SharingSignIn {
  static PIN = 'pin';
  static WRONG_PASSWORD = 'Wrong username or password.';
  static LOCKED = 'Too many attempts. Try again later.';
  static NO_SESSION = 'This kind of sign-in cannot keep a session.';

  constructor({ pairing, verifiers, tokens, getInstanceName }) {
    this._pairing = pairing;
    this._verifiers = verifiers;
    this._tokens = tokens;
    this._getInstanceName = getInstanceName;
  }

  signIn(secret, options = {}) {
    const presented = SharingSignIn.presentedOf(secret, options.username);
    if (!presented && SharingSignIn._hasUsername(options.username)) return { success: false, error: SharingSignIn.WRONG_PASSWORD };
    if (!presented) return this._pairing.pair(secret, options);
    const lockedFor = this._verifiers.lockedFor(presented, { req: options.req });
    const principal = this._verifiers.verify(presented, { realm: AuthRealm.SHARING, req: options.req });
    if (!principal) return SharingSignIn._refusal(presented, lockedFor);
    const token = this._tokenFor(principal, presented, options);
    if (!token) return { success: false, error: SharingSignIn.NO_SESSION };
    return { success: true, token, name: this._getInstanceName(), user: AuthPrincipal.userName(principal) };
  }

  sessionFor(subject, { peerHint } = {}) {
    const principal = this._verifiers.resolve(subject, { realm: AuthRealm.SHARING });
    if (!principal) return { success: false, error: SharingSignIn.NO_SESSION };
    return { success: true, token: this._issueSession(principal, peerHint), name: this._getInstanceName(), user: AuthPrincipal.userName(principal) };
  }

  methods() {
    const types = this._verifiers.forRealm(AuthRealm.SHARING).map((verifier) => verifier.type).filter((type) => AuthType.signsIn(type));
    return [SharingSignIn.PIN, ...new Set(types)];
  }

  options() {
    return this._verifiers.forRealm(AuthRealm.SHARING).filter((verifier) => verifier.signIn)
      .map((verifier) => ({ type: verifier.type, label: verifier.signIn.label, url: verifier.signIn.path }));
  }

  static presentedOf(secret, username) {
    const text = typeof secret === 'string' ? secret : '';
    if (SharingSignIn._hasUsername(username)) return PresentedCredential.of(PresentedCredential.FORM, text, username);
    return SharingUsers.looksLikeKey(text) ? PresentedCredential.of(PresentedCredential.FORM, text.trim()) : null;
  }

  _tokenFor(principal, presented, { peerHint } = {}) {
    if (principal.session || AuthType.secretIsBearer(principal.type)) return presented.secret;
    const subject = { verifier: principal.verifier, id: principal.id };
    if (!this._verifiers.resolve(subject, { realm: AuthRealm.SHARING })) return null;
    return this._issueSession(principal, peerHint);
  }

  _issueSession(principal, peerHint) {
    const subject = { verifier: principal.verifier, id: principal.id };
    return this._tokens.issue({ label: principal.label, peerHint: peerHint || principal.peerHint, subject }).token;
  }

  static _hasUsername(username) {
    return typeof username === 'string' && username.trim() !== '';
  }

  static _refusal(presented, lockedFor) {
    if (lockedFor > 0) return { success: false, error: SharingSignIn.LOCKED, retryAfterMs: lockedFor };
    return { success: false, error: presented.hasUsername ? SharingSignIn.WRONG_PASSWORD : SharingUsers.UNKNOWN_KEY };
  }
}

module.exports = SharingSignIn;
