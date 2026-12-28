# TabPreviewManager

`core/browser/TabPreviewManager.js`

Parks a live tab's WebContentsView over a rectangle reserved by another tab's
renderer, so a page can be watched and driven inline inside a DOM surface. The
motivating case is the tab the chat agent is on shown live in its tool card: its
work tab, or the silent tab a web lookup reads a page in.

There are two instances (`app/browser/TabSurfaces.js`), each with one preview
of its own:

| Instance | Channel | Fits the page | Frames | On/off setting |
|---|---|---|---|---|
| The chat's (the agent's work tab in its tool card) | `tab-preview` | yes | yes | `core.chat.tabPreview` |
| The Code surface's (the project's preview beside the editor, [CodePreviewService](../code-preview/CodePreviewService.md)) | `code-preview` | no: the page is shown at its own size, so it lays out for the pane's width as it would in a window that wide | no | none, always available |

## Methods

- `new TabPreviewManager(mainWindow, tabViewManager, { db, channel, fitToRect, frames, modeKey })` listens to the
  TabViewManager's `tabSwitched`, `boundsChanged`, `tabClosed` and registers IPC. `channel` (default
  `tab-preview`) is the prefix of its IPC channels; `fitToRect: false` leaves the page's zoom alone;
  `frames: false` captures nothing on a timer; `modeKey: null` means always on, with no `get-enabled` /
  `set-enabled` channels.
- `mode()` `'live' | 'off'` from setting `core.chat.tabPreview` (default live);
  `isEnabled()`; `setEnabled(enabled)` persists and, when turning off, detaches at once.
- `attach({ tabId, hostTabId })` begins a preview. Refused for unknown tabs,
  self-preview, or when the setting is off. A silent tab is accepted (see "A silent
  tab" below). Attaching a different tab detaches the current one. Nothing paints
  until the host reports a rect.
- `setRect({ x, y, width, height, visible })` positions it, in the host view's CSS px.
- `detach()` unparks, restores the user's zoom, and emits `detached`.
- `focus()` switches to the previewed tab (promotes it to the strip). A silent tab
  can never join the strip, so its page (`entry.url`) is opened in a new tab of the
  user's own instead.
- `previewedTabId()`; `preview` (public state, including the fitted `zoom`).
- `captureFrame({ maxWidth = 640, quality = 70 })` a JPEG data URL frame, or null
  when nothing painted.
- `reapply()` re-asserts position and z-order (after anything restacks the content view).
- `destroy()` detaches and removes IPC.
- Events: `attached`, `detached`, `raised` (main.js re-raises ChromeOverlay layers on it).

IPC (shown for the default channel): `tab-preview:rect`, `:detach`, `:focus` are accepted only from the current
host's webContents, so another renderer cannot move the preview. `tab-preview:get-enabled`
and `:set-enabled` are global. Frames go to the host on `tab-preview:frame`.

## Why

Tab pages are native views that always paint above the window DOM, so an iframe or
canvas can never show a real tab. ChromeOverlay adds new views on top; this borrows
an existing tab view and positions it.

Two rules drive every decision:

1. `setBounds` resizes the page, it does not crop it. A rect not fully inside the
   content area is not shown at all (see TabPreviewGeometry).
2. Z-order is child order. A tab switch re-appends the active view last and buries
   the preview, so it re-raises on every switch. Plain rect updates do not restack,
   so scrolling does not thrash the view tree.

The preview only paints while its host is the active tab, and never while the
previewed tab is itself active (TabViewManager owns its bounds then).

Fit zoom: the card is about 600px wide, so at 100% a site lays out for a narrow
viewport. The page is zoomed out to a desktop-ish width, then measured and zoomed
further if it nearly fits, with a floor so infinite-scroll pages stop. A fit runs
once per size and again after `did-stop-loading`. The user's stored zoom is never
changed and is restored on detach or promotion.

Still frames every 1.5 s give the card a last-known image when the live view
cannot paint. `capturePage` needs a painting view, so no capture happens while the
preview is hidden, and a slow capture that outlives a detach is discarded.

Drag regions need no handling: TabViewManager neutralizes `-webkit-app-region` in
every tab document.

## A silent tab (2026-12-25)

`attach` used to refuse a silent tab, so with "Watch the browser tab live" on, a
`web_search` showed nothing: every page it renders is in a silent tab
([SilentTab](../llm-server/chat/web-tools/SilentTab.md)). A silent tab is now
previewed like any other, with two differences that follow from how
[TabLayout](tab-view/TabLayout.md) keeps it:

- The layout lends a silent tab a place behind the tab on screen and puts it back
  there on every re-fit and after each of its navigations. While the preview has the
  view painted over its card it sets `entry.previewPainted`, and `TabLayout.applyTo`
  leaves such a view alone; without that the first navigation of the lookup pulled
  the view back under the chat.
- `_park` (the card scrolled away, another tab in front, the preview ended) clears
  the flag and hands a silent tab back to the layout (`layoutTab`), as it already did
  for a tab a remote viewer has sized. Hiding it at zero size would leave its page
  with no viewport for the rest of the lookup.

## One zoom per host name (2026-12-25)

Chromium keeps one zoom per host name within a session, and the port does not
count. The app serves its own UI from `127.0.0.1`, so fitting a previewed page that
is also on `127.0.0.1` (a local site the agent was sent to) zoomed the chat page
with it: the chat shrank to 34%, the card shrank with the chat, and the fit ran to
its floor. Seen live in the chat-tab-preview e2e suite, whose pages are served from
loopback. `_fitEntry` now skips the fit for a page that shares the host tab's
session and host name (`_sharesZoomWithHost`) and clears `preview.zoom`, so detach
does not write a zoom back to that host either. Such a page is shown at the zoom it
has, laid out for the card's width. `localhost` and `127.0.0.1` are different host
names to Chromium, so a page on `localhost` is fitted as before.

## Capturing a preview that is not on screen (2026-11-14)

`captureFrame` used to answer null for a preview that was hidden: the card scrolled out of view, another tab in front, or a preview never shown at all (ISSUES.md entry 1). The run's last frame comes from `captureFrame` (TabPreviewSession.end), so such a finished card stayed an empty box.

Measured in the running app before choosing a fix: `capturePage` on a hidden view gives an empty image at any size, with or without `stayHidden`; a visible view placed outside the window also gives an empty image, because it is never painted (an earlier probe that seemed to work had flashed the view on screen first). A visible view inside the window at the bottom of the view stack, covered by the active tab's view, paints and is captured in about 70 ms.

So a preview that is not on screen (`_isOffScreen`: not painted over its card, and not the user's active tab) is lent a place underneath for the capture (`_lendPlaceUnderneath`): re-added at stack index 0, placed at the content area's corner at the size it last had over its card (`lastSize`, else `CAPTURE_SIZE` 1024x640, never larger than the content area), made visible. `_firstPaintedImage` asks every `CAPTURE_POLL_MS` (50) for up to `CAPTURE_WAIT_MS` (1000) until an image is not empty. `_takeBackLentPlace` then hides it again, unless it was painted over its card or became the active tab while the capture ran. With no content area to hide under, nothing is lent and the answer is null as before. A preview on screen is captured in the same tick, untouched. The frame ticker still runs only while the preview is shown; only this one capture reaches a hidden view.

Both places that hide a background view again (`_takeBackLentPlace`, `_unpaint`) go through `_park(entry)`. A tab a remote viewer has sized (`entry.viewSize`, Tab Share) is not hidden there: it goes back to the layout (`TabViewManager.layoutTab`), which keeps it at that size behind the active tab ([TabLayout](tab-view/TabLayout.md)).

Constructor seams for tests: `{ captureWaitMs, capturePollMs }`.
