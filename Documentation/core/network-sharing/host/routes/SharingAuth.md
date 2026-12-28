# SharingAuth

`core/network-sharing/host/routes/SharingAuth.js`

Express middleware guarding `/sharing`.

## Methods

- `new SharingAuth(service)` (`getBindMode`, `isEnabled`, `verifyCredential`).
- `originPolicy`: 403 `{ error: 'Origin not allowed by sharing policy' }`
  unless `OriginPolicy.originAllowed(service.getBindMode(), req)`.
- `requireEnabled`: 503 `{ error: 'Network Sharing is disabled on the host' }`.
- `requireToken`: 503 when disabled, then the Authorization header (a bearer or
  Basic auth), read as a
  [PresentedCredential](../../../shared/auth/PresentedCredential.md) by
  [SharingCredentialReader](../SharingCredentialReader.md)`.header`, through
  `verifyCredential(credential, { req })`; 401 `{ error: 'Invalid or missing
  credential' }` on a miss. Any credential a sharing verifier accepts passes.
  Sets the [AuthPrincipal](../../../shared/auth/AuthPrincipal.md) on the request
  as `req.authPrincipal` and, for the sharing routes that read it,
  `req.sharingToken` (the same object).
- `requireBrowserCredential({ as = 'json' })`: the same, but the credential may
  also come from `?token=` or the `luma_share_token` cookie
  (`SharingCredentialReader.browser`); `as: 'text'` sends the same messages as
  plain text for document routes.
- `requireShareFlag(flag, message, { as = 'json' })`: after a credential check, 403 `message` unless the
  credential's effective share flags (master plus its user's overrides) include `flag`.

## Why

A disabled host answers 503 before any credential check, so it never reveals
whether a presented credential was valid. The wider browser credential is
confined by name to the routes an iframe, a script tag or a cookie-riding
fetch reaches; `as` only picks the error encoding, since a JSON body would
render as literal text inside a frame.
