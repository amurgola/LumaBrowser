# CredentialVerifier

`core/shared/auth/CredentialVerifier.js`

Base of a built-in credential verifier: one kind of secret the app accepts.
[AuthVerifierRegistry](AuthVerifierRegistry.md) runs the verifiers. An
extension's verifier does not need this class: it is any object with the same
members ([AuthSurface](../../shell/extensions/AuthSurface.md)).

## Methods

- `new CredentialVerifier({ id, type, label, realms, silent = false })`: `type`
  is an [AuthType](AuthType.md), `realms` a list of [AuthRealm](AuthRealm.md)
  values. `silent` keeps the credentials it accepts from being announced to
  observers.
- `verify(presented, context)`: subclasses implement it; the base throws.
  `presented` is a [PresentedCredential](PresentedCredential.md), `context` is
  `{ realm, ip, method, path }`. It must be synchronous. Returns one of:
  - the principal's own fields, `{ id, label, ... }`
    ([AuthPrincipal](AuthPrincipal.md)); the registry adds the type and the
    verifier;
  - `{ subject: { verifier, id }, session }` for a sign-in session that stands
    for another verifier's principal;
  - `null` when the credential is not this verifier's.
- `resolve(subjectId, context)`: optional, not on the base. The principal's
  fields for an id this verifier returned earlier, or `null` when it no longer
  knows it. A verifier without it cannot back sign-in sessions.

## Built-in verifiers

- [CoreApiKeyVerifier](../../shell/api-security/CoreApiKeyVerifier.md)
- [InternalTokenVerifier](../../shell/api-security/InternalTokenVerifier.md)
- [PairingTokenVerifier](../../network-sharing/host/auth/PairingTokenVerifier.md)
- [AccessKeyVerifier](../../network-sharing/host/auth/AccessKeyVerifier.md)
