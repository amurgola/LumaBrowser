# PageMirror

`extensions/tab-share/mirror/PageMirror.js`

Runs one shared tab's Live page feed from the main process. Live page
(experimental, off by default) gives a guest the page itself instead of a
picture of it: the guest's browser rebuilds the tab's DOM in a sandboxed frame,
laid out for the guest's own window, and what the guest does there comes back
in element terms.

[TabStreamer](../TabStreamer.md) owns one per shared tab.

## How the feed works

- The capture script ([ScriptBundle](ScriptBundle.md) `page()`, ending in
  [page/boot](page/boot.md)) is injected into the tab's page with
  `executeJavaScriptInIsolatedWorld` (world `WORLD_ID`, 1100), so the page's
  own scripts never see it. It leaves a [PageCapture](page/PageCapture.md) at
  `globalThis.__lumaTabMirror`.
- While at least one guest is on the feed, the page is polled every
  `POLL_MS` (100 ms) with `sync({ snapshot })`. The answer is JSON text, passed
  on unparsed: `{ t:'dom', k:'snap', d }` to guests waiting for a snapshot,
  `{ t:'dom', k:'ops', d }` to guests that have one.
- A call that finds no capture (`'__absent'`: the tab navigated to a new
  document) injects the script and marks every guest as waiting, so each gets
  a snapshot of the new document on the next poll.
- A guest more than `STALE_BYTES` (4 MB) behind is sent no more operations
  (they cannot be skipped one by one) and gets a fresh snapshot once its
  backlog is under `CAUGHT_UP_BYTES` (64 KB).
- When `getWebContents()` answers null (the host switched Live page off, the
  tab is gone or no longer shows a web page) every guest is sent
  `{ t:'dom', k:'off' }` and handed back through `onEnded`.
- `webContents.executeJavaScriptInIsolatedWorld` waits while the main frame is
  loading, so a copy pauses during a navigation and resumes with the new page.
  A failing poll is logged once per streak.

## Methods

- `new PageMirror({ getWebContents, onEnded, log, source })`: `source` is the
  page script (tests); otherwise read on first use.
- `viewerCount`; `add(viewer)` (asking again starts that guest over from a
  snapshot), `remove(viewer)`, `destroy()`.
- `syncOnce()`: one poll, as above.
- `resolvePointer(msg)`: a guest's `{ t:'el', k, i, ri, fx, fy, b, cc }` to the
  pointer message for the same place in the tab's own layout (`{ t:'mouse', k,
  x, y, b, cc }` or `{ t:'click', ... }`, fractions of the view), or null. A
  press or tap asks the page to scroll the element into view first; a move
  whose place is out of view is dropped; a release out of view lands at the
  edge so a drag always ends.
- `scroll(spot)`, `setValue({ i, v })`: passed to the page as JSON data.
