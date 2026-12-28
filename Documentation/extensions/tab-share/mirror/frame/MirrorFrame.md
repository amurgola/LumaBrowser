# MirrorFrame

`extensions/tab-share/mirror/frame/MirrorFrame.js`

The guest's end of a Live page share, running in the sandboxed frame of the
viewer page ([MirrorFramePage](../MirrorFramePage.md)). The frame has no
socket of its own: the [viewer page](../../web/viewer.md) passes the host's
messages in and the guest's input out by `postMessage`, on the channel
`luma-mirror`.

## Messages

- In, from the viewer page only (`event.source` must be the embedding window):
  `{ luma, k:'snap', d }` rebuilds the copy ([MirrorDom](MirrorDom.md)) and,
  `RESCROLL_MS` (600 ms) later, places the scroll again (the copy's stylesheets
  load after it is built, and the page's height with them);
  `{ luma, k:'ops', d }` patches it and hands scroll operations to
  [MirrorScroll](MirrorScroll.md) and focus operations to
  [MirrorFrameInput](MirrorFrameInput.md); `{ luma, k:'mode', interact }`.
- Out: `{ luma, m }`, where `m` is `{ t:'ready' }` once at start, or a report
  from the scroll follower or the input reporter.

## Methods

- `new MirrorFrame({ view, dom, scroll, input, send })`; `start()`.
