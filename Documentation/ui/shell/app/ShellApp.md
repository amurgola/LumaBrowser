# ShellApp

`ui/shell/app/ShellApp.js`

Composition root of a browser window: builds every shell part with its collaborators, installs them in the legacy order (listener order decides which Escape handler runs first), publishes the window globals, starts BrowserRenderer and, in the main window, the slot manager, the extension renderers and the setup-wizard gate. A window a tab was dragged out into ([WindowMode](../window/WindowMode.md) detached) skips those three.

## Methods

- `new ShellApp({ SetupWizard, UISlotManager, BrowserRenderer })`; any may be omitted and that part is skipped.
- `start()` runs the whole boot (was `initializeApp`).
- Right after the parts are built it installs the shared dropdown (`SelectMenu.install(document, { covered })`), once
  for the whole document: Settings, the history and bookmark windows, and every extension page and panel mounted here.
  `covered` is [ViewBoundsReporter](../layout/ViewBoundsReporter.md)'s `pageBox`.
- Public fields after start: `detached`, `store`, `log` (the [NotificationDock](../notifications/NotificationDock.md)), `bounds`, `host`, `popupMenu`, `tabActions`, `settings`, `feedback`, `providers`, `slotManager`, `browserRenderer`, `wizard`, `extensionLoader`, `palette` and the other parts.
- The search palette's chrome side, [ShellPalette](../palette/ShellPalette.md) (with a [SettingsReveal](../settings/SettingsReveal.md) over the Settings modal and slot manager), is built and installed just before ChromeKeyboard, which receives it as `palette`.
- Right after it, a [StartupModelAlert](../notifications/StartupModelAlert.md) (over the log, that SettingsReveal and `window.ipcBridge`) is installed.

## Globals

Reads `window.browserDataAPI`, `window.modelStatusAPI` (each `{ message, type, key? }` goes to the dock with its key, so a model's status lines replace each other), `window.bookmarksAPI`, `window.electronAPI.openDashboard`. Writes the globals listed in [ShellGlobals](ShellGlobals.md).

The HTTP sign-in prompt ([HttpAuthPrompt](../http-auth/HttpAuthPrompt.md), field `httpAuth`) is built with the popups,
handed to TabEventSync and the overlay router, and follows the page's bounds and the window's size.

## Changes (2026-12-24)

`modalDock` is the [ModalDockRail](../modal-dock/ModalDockRail.md), installed right after the notification dock.

## Changes (2026-12-25)

`themeToggle` is the [ThemeToggle](../theme/ThemeToggle.md) at the rail's right end, installed after `modalDock`.
`themeTips` is a second [ToolbarTips](../nav/ToolbarTips.md) over that one button (`above: true`), installed with
`toolbarTips`; it is null on a page without the button.

## Changes (2026-12-30)

A [LinkTargetBar](../nav/LinkTargetBar.md) is installed with the rail's other parts, after `themeToggle`.
