# AccessKeyVerifier

`core/network-sharing/host/auth/AccessKeyVerifier.js`

Verifies a named sharing user's access key (`lumauser_...`). A
[CredentialVerifier](../../../shared/auth/CredentialVerifier.md) with id
`sharing.access-key`, type `api-key` and the `sharing` realm only.

## Methods

- `new AccessKeyVerifier(users)`: `users` is
  [SharingUsers](../SharingUsers.md).
  [SharingHostService](../SharingHostService.md) registers it.
- `verify(presented)`: `users.credentialFor(secret)`: the user as
  `{ id, label, peerHint, kind, user: true, overrides }`, where `overrides` are
  the permissions the host gave it ([AccessPolicy](../AccessPolicy.md)); `null`
  for an unknown key or a disabled user.

There is no `resolve`: after a sign-in the key itself stays the bearer
([SharingSignIn](../SharingSignIn.md)).
