# ChromeExtensionPageWindows

`core/chrome-extensions/ChromeExtensionPageWindows.js`

Opens an installed extension's pages: the popup or options page in a window of
its own, the toolbar popup as a view inside the browser window, and the pages
an extension opens itself as pop-out windows.

## Methods

- `new ChromeExtensionPageWindows({ service, openUrlInTab, sessionProvider })`:
  `service` is [ChromeExtensionService](ChromeExtensionService.md);
  `openUrlInTab(url)` receives web links the page opens; `sessionProvider`
  defaults to the shared tab partition (`persist:main`).
- `open(id, kind)`: `kind` is `popup` or `options`. Loads every enabled
  extension into the tab session, then opens a sandboxed, context-isolated
  window on `chrome-extension://<id>/<page>`. Returns `{ reused: false }`, or
  focuses the open window for that extension and kind and returns
  `{ reused: true }`. Throws for an unknown kind, an unknown or disabled
  extension, or one without that page.
- `openPopout(id, url, { width, height })`: a window of its own for one of
  the extension's own pages, a new one each time, at the size asked for (the
  popup's 420x640 otherwise). Returns the `BrowserWindow`. Throws for an
  unknown or disabled extension and for an address that is not under
  `chrome-extension://<id>/`. This is what `chrome.windows.create` opens
  ([ChromeWindows](bridge/ChromeWindows.md)): Bitwarden's passkey and unlock
  prompts.
- `openInTab(url)`: an `http(s)` address goes to `openUrlInTab`; returns what
  the tab layer made of it (its description of the new tab), or `null` when
  nothing opened.
- `ChromeExtensionPageWindows.pageUrl(id, page)`.

The constructor offers the instance to `service.bridge.usePageWindows`, so
the bridge can open pop-outs and tabs for extensions.

## The chrome.* bridge

Every page (window, anchored popup, pop-out) loads
[shim-worker-preload.js](shim/shim-worker-preload.md) as its preload and is
handed to `service.bridge.attachPage` ([ShimBridge](bridge/ShimBridge.md)), as
is any window the page pops out (`did-create-window`; the child inherits the
preload). The page then asks the main process which tab is active instead of
Electron, which answers "the one with keyboard focus": the popup itself. That
is how Bitwarden's popup lists the logins for the page behind it.

## Window opens from the page

- The extension's own `chrome-extension://<id>/` pages are allowed (Bitwarden's
  "pop out").
- `http(s)` links go to a tab (`openInTab`) and the window is denied.
- Anything else is denied.

## Why

Electron draws no toolbar button for extensions, so a password manager could
never be unlocked. The window uses the tab session, not the default one: each
session holds its own instance of an extension with its own storage, and the
popup must share it with the content scripts running in tabs.

## Anchored toolbar popup

`open(id, 'popup', anchor)` with `anchor = { parent, x, y }` (a live
BrowserWindow and a point in its content coordinates, the toolbar button's
bottom right) opens the popup as Chrome does, under the button, as an
[ExtensionPopupView](ExtensionPopupView.md): a view inside the browser window,
sized to its page and closed when focus moves elsewhere in the app. It was a
frameless child window until 2026-12-04; a Wayland compositor ignores the
position an app asks for, so that window opened away from the button.

Because the click on the button takes focus from the popup and so closes it
first, an anchored open within `TOGGLE_GRACE_MS` of the popup closing returns
`{ toggledClosed: true }` instead of reopening, which makes the button a
toggle. The anchored popup is keyed separately from the Settings one, which
keeps the ordinary framed window. An anchor without a live parent falls back
to that window.

## closeFor

`closeFor(id)` closes every page (popup, anchored popup, options, pop-outs) of
an extension. The IPC handlers call it before removing or disabling it.
