# PairingTokenVerifier

`core/network-sharing/host/auth/PairingTokenVerifier.js`

Verifies a token the sharing host issued (`lumapeer_...`): a device paired with
the PIN, or the session of a sign-in another verifier accepted. A
[CredentialVerifier](../../../shared/auth/CredentialVerifier.md) with id
`sharing.pairing-token`, type `token` and the `sharing` realm only.

## Methods

- `new PairingTokenVerifier(tokens)`: `tokens` is the
  [TokenStore](../../TokenStore.md).
  [SharingHostService](../SharingHostService.md) registers it.
- `verify(presented)`: looks the secret up in the store, which also stamps when
  the token was last used:
  - unknown or revoked: `null`;
  - a paired device: `{ id, label, peerHint, kind: 'device' }`;
  - a sign-in session (the entry has a `subject`): `{ subject, session }`, with
    the entry's id as `session`.

For a session [AuthVerifierRegistry](../../../shared/auth/AuthVerifierRegistry.md)
resolves the subject, so the principal is the signed-in user and not the device,
and usage is counted against the user whichever session it came from. The
session ends when the host revokes the token or when the verifier behind it no
longer knows the user.
