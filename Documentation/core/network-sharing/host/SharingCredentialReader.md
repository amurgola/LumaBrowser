# SharingCredentialReader

`core/network-sharing/host/SharingCredentialReader.js`

The places a request to `/sharing` may carry its credential, read through the
shared [CredentialReader](../../shared/auth/CredentialReader.md). Both methods
return a [PresentedCredential](../../shared/auth/PresentedCredential.md), or
null when the request carries none.

## Methods

- `SharingCredentialReader.header(req)`: the Authorization header only, as
  `Bearer <token>` or as Basic auth (a username and password). Reads
  `HEADER_SOURCES`.
- `SharingCredentialReader.browser(req)`: the header, else `?token=`, else the
  `luma_share_token` cookie. Reads `BROWSER_SOURCES`.
- `SharingCredentialReader.HEADER_SOURCES`, `BROWSER_SOURCES`: the
  [CredentialSource](../../shared/auth/CredentialSource.md) lists, in the order
  tried. `COOKIE_NAME` (`luma_share_token`), `QUERY_NAME` (`token`).

## Why

Normal routes take the header only. The few browser-navigated routes (an
iframe src, a script src, fetches riding a document's cookies) cannot set a
header, so they accept the wider set; the query form lands in proxy logs,
referers and history, which is why it is confined to those routes (see
[SharingAuth](routes/SharingAuth.md)).
