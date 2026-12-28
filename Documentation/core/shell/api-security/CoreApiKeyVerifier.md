# CoreApiKeyVerifier

`core/shell/api-security/CoreApiKeyVerifier.js`

Verifies a core API key (`luma_...`, made in Settings > API & MCP). A key acts as
the host's owner wherever it is accepted: the local API, Network Sharing and the
remote MCP endpoint. A
[CredentialVerifier](../../shared/auth/CredentialVerifier.md) with id
`core.api-key`, type `api-key` and all three realms.

## Methods

- `new CoreApiKeyVerifier(keys)`: `keys` is anything with
  `keyEntryFor(secret)` answering `{ id, label }` or `null`. In the app that is
  [ApiSecurity](../ApiSecurity.md), which registers this verifier itself.
- `verify(presented)`: `{ id, label, kind: 'key', owner: true }` for a
  configured key, else `null`. Only the secret is looked at, so a key works as a
  bearer, in a header or as the password of Basic auth.

There is no `resolve`: a key is its own bearer and never needs a session.
