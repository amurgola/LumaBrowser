# ViewBoundsReporter

`ui/shell/layout/ViewBoundsReporter.js`

Tells main where to draw the active tab's native view. Recomputes at most once per frame when the container, the window or any overlay changes (ResizeObserver plus a body MutationObserver that also discovers dynamically mounted overlays such as LumaModal dialogs), and sends only real changes.

## Methods

- `new ViewBoundsReporter(container)`.
- `install()`.
- `queue()` (was `queueBoundsUpdate`).
- `computeBounds()`.
- `onChange(listener)`: `listener(rect)` runs after a changed rectangle was sent to main (a panel opened, the window resized), for whatever floats over the page and has to follow it ([SiteSetupIsland](../site-setup/SiteSetupIsland.md)). Returns the unsubscribe function.
- `ViewBoundsReporter.isOverlayVisible(el)`.
- `ViewBoundsReporter.OVERLAY_SELECTORS`.
- `lastSent`.
- `pageBox`: the last sent rectangle as `{ left, top, right, bottom }`, null before the first send, empty while a modal
  is up. The shared dropdown is installed with it, so a list next to the page is never opened under the page.

## Globals

Reads `window.tabAPI.setBounds`.
