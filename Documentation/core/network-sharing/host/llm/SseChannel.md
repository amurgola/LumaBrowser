# SseChannel

`core/network-sharing/host/llm/SseChannel.js`

A server-sent-events response that opens its headers on the first frame and
swallows writes to a closed socket.

## Methods

- `new SseChannel(res)`.
- `open()`: once, unless headers are already sent: `text/event-stream`,
  `no-cache, no-transform`, `keep-alive`, then `flushHeaders()`.
- `data(payload)`: `data: <json>` frame. `event(type, payload)`: `event: <type>`
  plus data. `done()`: `data: [DONE]`.
- `eventWithId(id, type, payload)`: a typed frame with an `id:` line (what an EventSource sends back as
  Last-Event-ID). `retry(ms)`: a `retry:` frame. `comment(text)`: a `: text` keep-alive line.
- `open()` also sends `X-Accel-Buffering: no`, so a proxy or tunnel in front of the web backend passes frames on
  as they are written.
