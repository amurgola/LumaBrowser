# ChromeOverlay

`core/browser/ChromeOverlay.js`

Display-only WebContentsView layers stacked above the tab views so browser-chrome
popups (URL suggestions, bookmark menus, the notification log) render on top of
the page. One per browser window: the main window's (TabSurfaces) and one per
detached window ([TabWindows](../../app/window/TabWindows.md)).

## Methods

- `new ChromeOverlay(mainWindow, { acceptsSender })` registers its IPC channels and warms the
  `popup` and `notif` layers: at once when the window's shell document has already loaded
  (or the window cannot say), otherwise on its `did-finish-load`, so the two layer renderer
  processes do not compete with the shell's first paint. `acceptsSender(webContents)` decides which renderers'
  show / set-active / hide requests are this window's; by default only its own
  window's renderer. The main window's accepts every sender that is not a detached
  window's chrome.
- `show({ id = 'popup', surface, x, y, bottom, width, maxHeight, estHeight, focusable = false })` shows or
  updates a layer. `y` anchors the top; `bottom` anchors the bottom edge and derives
  `y` from the height. Initial height is `min(maxHeight || 600, estHeight || 220)`.
  A layer already on show that is shown again without `estHeight` is a redraw in place:
  it keeps the height it has until the new content is measured, and its content is sent
  with `redrawn: true`. A popup that follows live data (the downloads list) is updated
  this way, so it neither disappears nor jumps to a guessed height on every update.
  `focusable` lets the layer keep the keyboard for a text box in its content; it holds
  for that content only, and a layer that had the keyboard when it stops being focusable
  (the next `show`, or `hide`) hands it back to the shell.
  `surface` is the data the layer draws (the contract is in
  [OverlayUi](ui/overlay/OverlayUi.md)); it is sent on `overlay:content` as `{ surface, maxHeight, redrawn }`, or queued
  until the layer's page loads.
- `measure(sender, { height })` resizes the layer whose webContents is `sender` to
  its reported height, clamped to `maxHeight`, keeping a bottom anchor fixed.
- `setActive({ id, activeIndex })` forwards `overlay:set-active` to a visible layer.
- `hide({ id })` hides a layer and zeroes its bounds.
- `raiseVisible()` re-appends every visible layer on top (call after tab views restack).
- `destroy()` removes its IPC listeners and removes and destroys every layer.
- `layers` is a public `Map<id, { id, view, visible, height, pending, ready, pendingContent }>`;
  main.js reads it for the view-stack debug dump.
- `ChromeOverlay.BACKGROUND` (`#00000000`): every layer composites transparently, so
  the page shows outside a panel's rounded corners. The overlay page must not paint
  a background on html/body.

IPC: `chrome-overlay:show`, `:set-active`, `:hide` (from an accepted sender) and
`:measure` route to the methods above; `chrome-overlay:action` and `:hover` from one
of this overlay's layers (others are ignored) are forwarded to its window tagged with `layer` (the layer id) and `id` (the row's own id if its data
carried one, else the layer id).

## Why

Tab pages are native WebContentsViews added to `mainWindow.contentView`, and native
views always paint above the window's DOM, so a DOM popup is hidden behind the
active page. No z-index fixes that, so popups live in their own views.

Per-pixel transparency of one WebContentsView over another is unsupported on
Windows (electron#45104 / #45105), so each layer is sized flush to its popup and its
background is the popup colour. A colour mismatch shows as a lighter fringe on
rounded corners and on first paint.

Layers are created at startup (right after the shell loads), so the first popup does not wait for a renderer.
A layer is built with `focusOnNavigation` off: by default Electron gives the keyboard to a view of the focused
window when its page loads, which took it from the address bar (or from the page the user was typing in) the
first time a layer was used. Layers do not want focus: a click on one gives it the keyboard, and it goes back
to the shell webContents on the next tick (asked for inside the focus event, the change is ignored and the
keyboard was left with no view once the layer hid). The one exception is a layer shown with `focusable`, for
content the user types into (the site setup island's box).

Only the first `show` of a layer restacks it, so content updates do not pop a layer
above its peers.

## Dependencies

Loads `overlay/overlay.html` and `overlay/overlay-preload.js` relative to this file.
Those are renderer-side files and are not ported yet.
