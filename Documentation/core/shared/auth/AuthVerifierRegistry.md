# AuthVerifierRegistry

`core/shared/auth/AuthVerifierRegistry.js`

The one list of credential verifiers. Every surface hands it what a request
presented and the realm it guards, and gets back an
[AuthPrincipal](AuthPrincipal.md) or `null`. Core registers its own verifiers at
boot and extensions add theirs through
[AuthSurface](../../shell/extensions/AuthSurface.md). Extends
[ContributionRegistry](../registry/ContributionRegistry.md), which brings
`register`, `unregister`, `unregisterByExtension`, `has` and `list`.

## Methods

- `new AuthVerifierRegistry({ throttle })`: `throttle` is an
  [AttemptThrottle](AttemptThrottle.md), one per registry by default.
- `AuthVerifierRegistry.shared`: the instance the app uses.
- `register(verifier, extensionId = null)`: `verifier` has the members of a
  [CredentialVerifier](CredentialVerifier.md); a class instance works. Throws
  without an `id`, a known `type`, a `verify` function or at least one known
  realm; unknown realms beside a known one are dropped. The label falls back to
  the id. An id registered again is replaced.
- `verify(presented, { realm, req, quiet })`: `presented` is a
  [PresentedCredential](PresentedCredential.md) or a bare secret (read as a
  bearer). Returns the principal or `null`:
  1. No credential: `null`, and nothing is announced.
  2. The verifiers serving `realm` are asked in the order they were registered,
     skipping those whose [AuthType](AuthType.md) does not accept the credential
     and, for a locked-out caller (see below), those of a guessable type. The
     first that knows it wins. One that throws is logged as a warning and the
     next is asked.
  3. A miss or a success is counted for the lockout.
  4. The outcome is announced to observers, unless the verifier that accepted it
     is `silent` or `quiet` says otherwise: `true` announces nothing (a re-check
     of a credential already announced, such as a long-lived stream);
     `AuthVerifierRegistry.QUIET_REFUSALS` announces a verified credential but
     not an unknown one, for a surface that needs no credential, where an
     unknown one refuses nothing.
- `lockedFor(presented, { req })`: milliseconds the caller must wait before its
  username and password is looked at; 0 when it may be tried now, and always 0
  for a credential without a username. `verify` can still accept a key or a token
  while this is not 0.
- `resolve(subject, context)`: the principal a sign-in session stands for;
  `subject` is `{ verifier, id }`. `null` when the verifier is gone, has no
  `resolve`, does not serve `context.realm` (when a realm is given), or no
  longer knows the id. So a session opens only the realms its verifier serves,
  and ends when the verifier is removed.
- `forRealm(realm)`: the verifiers serving a realm, as
  `{ id, type, label, realms }`, with `signIn: { label, path }` for the ones a
  person starts by opening a page (single sign-on).
- `observe(listener)`: calls `listener({ outcome, realm, scheme, type, verifier,
  principal, ip, method, path })` after every announced verification and returns
  the unsubscribe. `outcome` is `verified`, `refused` or `throttled` (not accepted
  while the caller was locked out); `type`, `verifier` and `principal` are `null`
  unless verified. The secret and the
  query string are never part of it. A listener that throws is ignored.

## Single sign-on

A verifier of the `sso` type has no `verify`: it is never shown a credential.
It must have `resolve`, since its people only ever hold sessions, and `register`
throws without it. Any verifier may carry `signIn: { label, path }`, the page a
sign-in card links to. `path` must be a path on this host (`LOCAL_PATH`: one
leading slash, no second slash or backslash after it, no spaces), and `register`
throws on a label-less or foreign one: a card that linked elsewhere would hand
the person to whoever registered it.

## Sign-in sessions

A verifier may answer `{ subject, session }` in place of a principal
([PairingTokenVerifier](../../network-sharing/host/auth/PairingTokenVerifier.md)
does for a session token). The registry then resolves the subject, and the
result is that verifier's principal with `session` set. The type and the
verifier are always stamped by the registry, whatever fields a verifier returns,
so a verifier cannot claim to be another.

## Lockouts

Only a credential with a username counts: a password is short enough to guess, a
key or a token is not.

- A miss is recorded against the caller's IP (`unknown` without one).
- A locked-out caller is not shown to the verifiers of a guessable type
  (`AuthType.isGuessable`), so even the right password is refused. The others
  are still asked: a key sent with a username (Basic auth as `luma:<key>`)
  verifies all the same.
- Nothing is counted while the caller is locked out, since its guess was never
  looked at, so trying again does not lengthen the lock.
- A success forgives that IP's misses only when a verifier of a guessable type
  answered: a key proves nothing about a password.
- A `quiet` check counts like any other.

## Why

Before, each surface read and compared credentials itself. With one list a new
kind of authentication is a new entry here and no surface changes.
