# InternalTokenVerifier

`core/shell/api-security/InternalTokenVerifier.js`

Verifies the per-launch token the app's own pages send in place of an API key.
A [CredentialVerifier](../../shared/auth/CredentialVerifier.md) with id
`core.internal-token`, type `token` and the `api` realm only.

## Methods

- `new InternalTokenVerifier(getToken)`: `getToken()` answers this launch's
  token. [ApiSecurity](../ApiSecurity.md) makes the token and registers the
  verifier.
- `verify(presented)`: `{ id: 'internal', label: 'LumaBrowser pages', owner:
  true }` when the secret is the token
  ([SecretCompare](../../shared/auth/SecretCompare.md)), else `null`.

## Why

It is `silent`: every request of every in-app page carries the token, and
announcing them would fill a verbose log. The token stands in for a required key
and no more: ApiSecurity recognises this verifier by its `ID` and still applies
the page origin and proxy rules, which a caller holding its own credential
skips.
