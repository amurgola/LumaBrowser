# ExtensionPopupView

`core/chrome-extensions/ExtensionPopupView.js` (main process)

An extension's toolbar popup, hung under its button as a `WebContentsView`
inside the browser window. Created by
[ChromeExtensionPageWindows](ChromeExtensionPageWindows.md) for an anchored
open. It extends `EventEmitter` and emits `'closed'` once.

## Why a view and not a window

Wayland does not let an app place its own windows. The popup used to be a
frameless child `BrowserWindow` positioned under the button with `setBounds`;
on a Wayland session (KDE Plasma, GNOME) the compositor ignored the position
and the popup opened wherever it chose, usually the middle of the screen. A
view inside the window is placed in the window's own content coordinates,
which works the same on every platform. The cost is that the popup cannot
reach outside the window, so it is kept inside the content area.

## Methods

- `new ExtensionPopupView({ anchor, session, preload })`: `anchor` is
  `{ parent, x, y }`, a live `BrowserWindow` and the button's bottom right in
  its content coordinates. The view is sandboxed and context-isolated, runs in
  `session` (the tab session, so the popup shares storage with the content
  scripts) and loads `preload`
  ([shim-worker-preload.js](shim/shim-worker-preload.md)).
  `enablePreferredSizeMode` is on.
- `open(url)`: adds the view to the parent's `contentView` and loads the page.
- `focus()`, `isDestroyed()`, `close()`, and the `webContents` property: the
  part of the `BrowserWindow` surface ChromeExtensionPageWindows uses, so an
  anchored popup and an ordinary page window are handled alike.
- `ExtensionPopupView.placement(anchor, content, size)`: the bounds for a page
  of that size. Width and height are clamped to 25x25 through 800x600
  (Chrome's popup limits), the right edge sits under the anchor's `x`, the top
  at its `y`, and the result stays inside `content` (the window's content
  width and height).

## Showing

The view starts at `INITIAL` (420x640) left of the visible area
(`OFFSTAGE_X`), so the page lays out and paints without a flash of an empty
box. A view hidden with `setVisible(false)` would not be laid out, and the
page would never report a size. The first `preferred-size-changed` moves it
under the button and focuses it; later ones resize it. A page that never
reports a size is shown at the initial size `SHOW_FALLBACK_MS` after it
loaded. A resize of the parent window places it again. The view has rounded
corners (`setBorderRadius`) and a white fill behind the page.

## Closing

- Focus moves to another part of the app: the popup's page loses focus while
  the parent window still has it (a click on the page, the toolbar or the
  address bar), or another window of the app takes focus.
- Focus leaving the app altogether (a 2FA code copied from a phone app, a
  password from a desktop vault) keeps it open.
- Open DevTools on the popup keeps it open through focus changes.
- The page closes itself (`window.close()`, which Bitwarden calls after an
  autofill): its webContents is destroyed.
- The parent window closes.

`close()` removes the view from the window and closes its webContents, which
a `WebContentsView` does not do by itself.
