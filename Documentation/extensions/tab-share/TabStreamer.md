# TabStreamer

`extensions/tab-share/TabStreamer.js`

One shared tab's frame feed and input sink, an EventEmitter. A guest watches
one of three ways: JPEG frames, WebRTC video, or the Live page feed.

## Methods

- `new TabStreamer({ getWebContents, getView, getFallbackBounds, getMode, getMeta, log, rtc, sleep, setViewSize, mirror, pageMirror })`.
  `rtc`: `{ available(), createPeer(send) -> { answer, candidate, close } | null }`.
  `mirror`: `{ available() }`, whether the host lets guests on the Live page
  feed. `pageMirror`: a [PageMirror](mirror/PageMirror.md) (tests); otherwise
  the streamer makes its own.
  `setViewSize({ width, height } | null)`: sizes the tab's view to a guest's
  window, or gives it back to the host.
- `addClient(ws)`: refuses once destroyed or at `MAX_CLIENTS` (8) with
  `{ t:'ended', reason:'ended'|'full' }` and close code 4001. Otherwise sends
  `{ t:'hello', mode, title, url, vw, vh, rtc, dom }`, the last frame meta and
  JPEG, and kicks the loop. Emits `viewers` (count).
- `removeClient(ws)`; `viewerCount`, `videoViewerCount` getters;
  `rtcAvailable()`; `mirrorAvailable()` (the host has Live page on and the tab
  shows an `http(s)` page: one of the app's own pages, a window tab or a local
  file is never copied, since such a page holds more than its picture shows).
- `broadcastMode()` (`{ t:'mode' }`; leaving interact also gives the tab its
  host size back), `broadcastMeta()` (`{ t:'meta', title, url, dom }`, where
  `dom` is whether the Live page feed is offered for the page now shown; kicks).
- `destroy(reason)`: every viewer gets `{ t:'ended', reason }` and close code
  4000; emits `viewers` 0; idempotent. `isDestroyed()`.
- `captureOnce()` -> `'sent' | 'same' | 'skip'`. A changed size broadcasts
  `{ t:'frame', w, h, vw, vh }`; an identical JPEG is not re-sent; guests on
  video or on the Live page feed and backed-up sockets are skipped.
- Loop: `kick()` (capture soon, reset back-off), `stopLoop()`,
  `isLoopScheduled()`. 100 ms while changing, 400 ms after 12 identical
  frames; runs only while some viewer is on frames. A failing capture is
  logged once per streak and backs off.
- `inputSettled()`: resolves when queued input has been sent.

## Message rules (safety)

`ping` -> `pong`; `rtc` signalling and joining or leaving the Live page feed
(`dom`) are allowed in view mode (they are not input).
Everything else is input and is honoured only when `getMode()` is
`'interact'`, within the per-socket rate limit (240/s), and with a live tab;
otherwise dropped server-side, never trusted to the client. Input is parsed by
[ClientMessageParser](ClientMessageParser.md), mapped by
[InputEventMapper](InputEventMapper.md) against the live view size (the last
frame's only when there is no view to ask) and applied by
[TabInputSink](TabInputSink.md).

## View size

`size` is input too, and it changes the tab for every guest, so a guest only
sends it on purpose (the viewer's Fit button, then that guest's own resizes
while it holds the tab). [TabViewFit](TabViewFit.md) keeps one holder, the last
guest to ask: `{ t:'size', w, h }` claims the tab, `{ t:'size', off:true }`
from the holder gives it back, and the holder leaving, the share leaving
interact mode or `destroy` frees it. Each guest that gains or loses the tab is
told `{ t:'fit', on }`, which is what its Fit button shows. Guests joining,
leaving or resizing without holding the tab change nothing. The host never
grows the view past its own content area, so the streamer reads the size the
view really got.

Guests scale their scroll distances by the view size in the frame meta, and the
frame loop stops while every guest is on video, so the meta would go stale
there. Each input message and each size change therefore compares the live view
size with the last meta and, when it differs, broadcasts
`{ t:'frame', w, h, vw, vh }` with the new `vw`, `vh` at once.

## Live page feed

`{ t:'dom', k:'want' }` puts the guest on the feed when `mirrorAvailable()`
(else it is answered `{ t:'dom', k:'off' }`): it stops getting frames, and the
[PageMirror](mirror/PageMirror.md) sends it a snapshot of the page and then
the changes. `{ t:'dom', k:'stop' }`, the guest leaving, or the feed ending
host-side (Live page switched off, the tab no longer on a web page) puts it
back on frames. The frame loop stops while nobody is on frames.

A Live page guest's input names an element of the page, not a point of the
picture (`{ t:'el', ... }`), and is taken only from a guest on the feed, under
the same interact-only gate and rate limit as all input. A scroll or a chosen
value is applied by the page. A pointer is first located in the tab's own
layout (`PageMirror.resolvePointer`), then mapped and sent as trusted input
like any other; it goes through `TabInputSink.enqueueResolved`, so keys typed
after a click wait for it.

## WebRTC

`want` creates one peer per viewer (or answers `{ t:'rtc', k:'unavailable' }`);
peer messages are relayed as `{ t:'rtc', ... }`. `answer` / `cand` go to the
peer. `up` (only with a peer) moves the viewer to video and emits `transport`;
the loop stops once nobody is on frames. `down` puts it back on frames. A
host-side `error` or `failed`/`closed` state frees the slot and drops the
viewer back to frames (a peer that ends during creation is closed, not kept).
