# StreamUrl

`extensions/moonlight/tabs/StreamUrl.js`

The addresses of the relay's pages. A stream tab is recognised by its address alone.

## Methods

- `StreamUrl.origin(port)`: `http://127.0.0.1:<port>`.
- `StreamUrl.signInPage(origin)`: `<origin>/manifest.json`, a small file of the relay's own. It gives a tab a document on the relay's origin, which is where the session cookie can be set.
- `StreamUrl.stream(origin, { hostId, appId, settings })`: `<origin>/stream.html?...`, the stream page of one app on one host, with the frame rate, bitrate and picture size from the settings and `dataTransport=websocket`.
- `StreamUrl.parse(url, origin)` -> `{ hostId, appId }`, or `null` when the address is not a stream page of the relay on that origin.

## Why

The WebSocket transport is one TCP connection on the relay's own port, with nothing to negotiate between a tab and a relay on the same computer. With it the relay asks the host for plain H.264, which the browser's own decoder plays.
