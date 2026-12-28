# InboundToken

`extensions/personal-hub/InboundToken.js`

The bearer token an automation presents to the Hub's inbound routes.
Generated on first use (`hub_` plus 48 hex characters), kept under the
extension's settings key `inboundToken`, rotated from the settings tab.

## Methods

- `new InboundToken(db, { random? })`.
- `get()`: the token, creating one when none is stored.
- `rotate()`: a fresh token (the old one stops working at once).
- `matches(headers)`: true for `X-Hub-Token: <token>` or
  `Authorization: Bearer <token>`, read by
  [CredentialReader](../../core/shared/auth/CredentialReader.md) from `SOURCES` and
  compared in constant time ([SecretCompare](../../core/shared/auth/SecretCompare.md)).
- `InboundToken.SOURCES`: the two headers in the order tried. `X-Hub-Token` wins, for
  when the gateway's API key already uses `Authorization`.
