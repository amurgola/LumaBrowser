# PushMessageDecryptor

`core/web-push/PushMessageDecryptor.js`

Opens an encrypted Web Push message with the subscription's own keys
(RFC 8291), using `http_ece`. Used by [WebPushService](WebPushService.md).
CommonJS.

## Methods

- `new PushMessageDecryptor({ ece })`. `http_ece` is required on first use.
- `decrypt({ payload, headers, keys })` returns the plaintext Buffer. `keys`
  is `{ privateKey, authSecret }` in base64url; `headers` are the message's,
  with lower-cased names. An empty payload (a push without data) is an empty
  Buffer. Throws when the message cannot be opened.
  - `aes128gcm`, the current content encoding and the default when a message
    names none: the sender's key and the salt ride in the payload.
  - `aesgcm`, the older one, chosen by `content-encoding` or by a
    `crypto-key` header: the sender's key is the `dh` parameter of
    `crypto-key` and the salt the `salt` parameter of `encryption`.
- `PushMessageDecryptor.headerParam(header, name)`: one parameter of a header
  such as `dh=abc; p256ecdsa=def` (semicolon or comma separated), or `''`.
