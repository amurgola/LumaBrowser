# TokenStore

`core/network-sharing/TokenStore.js`

Per-client bearer tokens the host issues: one per device paired with the PIN,
and one per sign-in session, when [SharingSignIn](host/SharingSignIn.md)
accepted a username and password (or another kind of credential that is not
itself a bearer secret). Stored under `core.sharing.tokens`.

## Methods

- `new TokenStore(db)`.
- `list()` returns the host UI view: `{ id, label, peerHint, createdAt,
  lastUsedAt, revoked, session, usageId, tokenPreview }` (14 visible token
  chars). `session` is true for a sign-in session, false for a paired device.
  `usageId` is whose usage the token's use is banked under: the entry's own id
  for a device, the subject's id for a session.
- `issue({ label, peerHint, subject })` mints and stores an entry, returning it
  with the full token. Label defaults to `Paired client`; label and hint are
  capped at 120 characters. `subject` (`{ verifier, id }`, both needed, else it
  is left out) makes the token a session of the principal that verifier vouches
  for.
- `verify(token)` returns the live entry for the token (`subject` included) and
  stamps `lastUsedAt`, or null. Tokens are compared with
  [SecretCompare](../shared/auth/SecretCompare.md).
- `revoke(id)`, `revokeAll()` (inherited); `remove(id)` deletes one entry.
- `TokenStore.generateToken()` returns `lumapeer_` plus 64 hex chars.
- `TokenStore.STORAGE_KEY`, `TokenStore.TOKEN_PREFIX`.

## Why

Rotating the PIN does not invalidate tokens, so a paired client keeps working.
`revokeAll` is the explicit reset. A session lives in the same list, so the host
can revoke it like a paired device.
[PairingTokenVerifier](host/auth/PairingTokenVerifier.md) turns an entry into
the principal a request carries.
