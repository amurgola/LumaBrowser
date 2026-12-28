# AuthPrincipal

`core/shared/auth/AuthPrincipal.js`

Who a verified credential belongs to, in the one shape every surface carries on
its request (`req.authPrincipal`). [AuthVerifierRegistry](AuthVerifierRegistry.md)
builds it from the fields a verifier returns.

## Methods

- `AuthPrincipal.create(fields)`: a frozen plain object, or `null` without an
  `id`:
  - `id`: a string, stable across requests (a key, device or user id). Usage is
    counted against it.
  - `type`: an [AuthType](AuthType.md).
  - `verifier`: the id of the verifier that accepted the credential.
  - `label`: what to call it, trimmed; falls back to the id.
  - `peerHint`: the name shown wherever a holder is listed; falls back to the
    label.
  - `kind`: what sort of holder (`person`, `group`, `device`, `key`), or
    `null`.
  - `owner`: true only for exactly `true`: acts as the host's owner (an API key,
    the app's own pages) and not as a guest.
  - `user`: true only for exactly `true`: a named person or group.
  - `overrides`: a user's permission overrides
    ([AccessPolicy](../../network-sharing/host/AccessPolicy.md)), or `null` to
    take the master settings.
  - `session`: the id of the sign-in session the credential is, or `null` when
    the credential is the principal's own secret.
- `AuthPrincipal.isOwner(principal)`: whether it acts as the owner; false for no
  principal.
- `AuthPrincipal.userName(principal)`: the label of a named user; `null` for a
  device, a key or no principal.
