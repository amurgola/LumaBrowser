# GooglePushConnection

`core/web-push/GooglePushConnection.js`

The one connection to Google's push service (`mtalk.google.com`) that every
subscription of this install shares, over the `@eneris/push-receiver`
library's client, which handles login, heartbeat and reconnecting. Used by
[WebPushService](WebPushService.md). CommonJS, an `EventEmitter`.

The library was written to receive one Firebase app's messages and decrypt
them itself. Two things adapt it:

- It is given placeholder Firebase credentials that pass its own check, so it
  never tries to register with Firebase and only logs the device in.
- Its decrypt step is replaced. The client calls the export of
  `dist/utils/decrypt` for every data stanza and emits what that returns, so
  an export that returns the stanza untouched makes every stanza come out as
  it arrived. Decryption then happens per subscription in
  [PushMessageDecryptor](PushMessageDecryptor.md), which also reads the
  current `aes128gcm` encoding the library does not.

The library is pinned to an exact version in `package.json`, and a test checks
that its client still takes the decrypt step from that export.

## Methods

- `new GooglePushConnection({ library, chromeVersion, now })`. The library is
  required on first use.
- `open(device, receivedIds)`: logs the device in and resolves once Google
  answered. `receivedIds` are the pushes already handled. A second call while
  open does nothing.
- `close()`, `isOpen()`.
- `GooglePushConnection.headersOf(stanza)`: a stanza's app data as one object
  with lower-cased names.

## Events

- `message`: `{ appId, headers, payload, persistentId }`. `appId` is the
  stanza's `subtype`, which names the subscription; a stanza without one is
  ignored. `payload` is a Buffer, empty for a push without data.

The client rejects its ready promise on every reconnect. Nothing here waits on
it, so each one is silenced.
