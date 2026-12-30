# NotificationDock

`ui/shell/notifications/NotificationDock.js`

The shell's notification dock (`window.addLogEntry`). A button in the window's bottom rail (`#notifDock` in `index.html`, styled by `ui/shell/css/notification-dock.css`) counts the entries the user has not seen; a new entry never opens anything. Clicking the button raises the list out of the rail in the chrome overlay's 'notif' layer (a surface from [NotificationDockSurface](NotificationDockSurface.md), which keeps the keyboard cursor's row highlighted when the list is re-sent; styles in `core/browser/ui/overlay/css/overlay-notification-dock.css`). Minimising it (the list's chevron, Escape, the button again, a click anywhere else in the shell, focus leaving the shell for good, or a page going full screen) marks everything seen and the count returns to zero. Earlier entries stay in the list under "Earlier" until Clear.

The rail is laid out under the page, so it never covers page content: the webview container above it shrinks by its 24px and the tab view follows. The extension bottom bar and the AI activity panel stand on it (`bottom: var(--notif-dock-height)`). Browser full screen (F11) hides it. The button has no icon (the tab strip and toolbar already carry bells with counts): it says "Notifications" in muted text at rest, and "3 new" plus "1 needs attention" while something is unseen.

## Methods

- `install()`: wires the rail button (click, keys), the On Demand tile rect, outside clicks, window blur/focus and page full screen.
- `add(message, type, { action: { label, run }, key }?)`: an entry with the same `key` replaces the earlier one (model status lines pass `model-status:<kind>`), so it counts once. `type` is `'info' | 'success' | 'warning' | 'error'`. Raises the unseen count (the rail button's words change and its count steps once; the polite live region reads the new count). Re-renders the list only when it is already open.
- `toggle()`, `open()` (does nothing while page full screen or browser full screen hides the rail, so the list never floats over a video), `hide()` (minimise; the name `window.hideNotificationLog` and the overlay router have always used; on a closed list it does nothing, so the unseen count survives a page going full screen), `render()`, `clear()`, `visible` (the list is open), `state` ([NotificationDockState](NotificationDockState.md)), `rail` ([NotificationDockRail](NotificationDockRail.md)).
- `runAction(id)`: runs that entry's action once and removes its button; the list stays open. A throwing action is swallowed (the action reports its own failure).
- Keys on the rail button while the list is open: ArrowDown/ArrowUp move the keyboard cursor over the rows (`chromeOverlayAPI.setActive(index, 'notif')`, the row text read through the live region), Enter runs the cursor row's button, Escape minimises.
- `NotificationDock.place({ innerWidth, innerHeight, buttonLeft, railHeight, tile, rows })` -> `{ x, bottom, width, maxHeight, estHeight }`: standing on the rail at the button's left edge, `WIDTH` 380 (narrower in a narrow window), at most `MAX_HEIGHT` 440 and `MAX_SHARE` 0.75 of the page area; moved beside an On Demand tile it would meet.
- `BLUR_MINIMISE_MS` (150): a click in the list moves focus to the overlay for a moment and ChromeOverlay hands it straight back, so only a blur that lasts this long minimises.

## Globals

Reads `window.chromeOverlayAPI`, `window.ipcBridge.on('on-demand:tile')`, `window.windowAPI.onPageFullscreen`.

## Minimised modals on the rail (2026-12-24)

The rail (`#notifDock` in `index.html`) also holds `#modalDock`, to the right of the button: the chips of the modals
that pages of this window minimised, drawn by [ModalDockRail](../modal-dock/ModalDockRail.md). Their styles
(`.modal-dock*`) are in the same `notification-dock.css`. A click on a chip counts as a click outside the list, so an
open notification list is minimised.

## The theme button on the rail (2026-12-25)

At the rail's right end sits `#themeToggle`, the button that switches the app between its dark and light themes
([ThemeToggle](../theme/ThemeToggle.md); styles `.theme-toggle*` in the same `notification-dock.css`). The list
itself needs nothing for the light theme: the overlay document reads the same tokens and hears the same
`prefers-color-scheme`.

## The hovered link's address on the rail (2026-12-30)

Between the minimised modals and the theme button, `#linkTarget` holds the rail's spare width and shows where the link
under the pointer leads ([LinkTargetBar](../nav/LinkTargetBar.md); styles `.link-target*` in the same
`notification-dock.css`). `.modal-dock` is therefore only as wide as its chips.
