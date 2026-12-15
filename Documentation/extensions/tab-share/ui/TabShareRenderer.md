# TabShareRenderer

`extensions/tab-share/ui/TabShareRenderer.js`

Tab Share in the main window. Three surfaces:

1. a tab-strip context-menu contribution
   (`window.registerTabMenuContributor`): "Share tab" when sharing is
   available, else for a shared tab "Sharing tab" (checked, with the watcher
   count or the mode) and "Stop sharing tab";
2. the [ShareDialog](ShareDialog.md);
3. the [share flags](TabShareFlags.md) on shared live tabs and the
   [settings page](TabShareSettingsPage.md).

All state comes from `ext.tab-share.status` and the `ext.tab-share.changed`
push; every `tab:state` push re-applies the flags.

## Methods

- `activate(context)`: adds the [stylesheet](TabShareStyles.md), listens for
  `changed` and `tab:state`, registers the menu contributor, the settings
  tab's `onActivate` (refresh) and the settings page over
  `context.containers.settingsContainer`, then refreshes. A second call
  deactivates first.
- `deactivate()`: stops listening, unregisters the menu, closes the dialog,
  clears the flags.
- `refresh()`: reads the status (keeping the last one on failure) and redraws
  the flags, the settings page and an open dialog.
- `invoke(name, ...args)`: `ext.tab-share.<name>` over the IPC bridge.
- `shareForTab(tabId)`, `stop(shareId)` (then refresh).
- `openDialog(tabId, tab)`: closes any open dialog and opens one;
  `dialog` is the open one or null; `dialogClosed(dialog)` is the dialog's
  call as it closes.

## IPC

Invokes `ext.tab-share.status`, `share(tabId, mode)`, `setMode(shareId, mode)`,
`stop(shareId)`, `stopAll`, `updateSettings(patch)`; listens on
`ext.tab-share.changed` and `tab:state`.

## Globals

Reads `window.registerTabMenuContributor`.
