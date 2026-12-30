# TabViewIpcController

`core/browser/tab-view/TabViewIpcController.js`

Routes the chrome renderers' tab-view IPC to the TabViewManager. Window-relative
requests act on the sender's window (`windowIdForSender`). Controller only.

## Methods

- `TabViewIpcController.register(manager, notificationRelay)`.

## Channels

`ipcMain.handle`: `tab-view:create`, `close`, `switch`, `navigate`, `reload`,
`go-back`, `go-forward`, `get-history`, `go-to-index`, `set-zoom`, `get-zoom`,
`get-all`, `get-order` (all tabs including silent, hidden and internal),
`clear-cache`, `set-persist`, `show`, `get-persisted`, `stop`, `hard-reload`,
`move`, `cycle` (delta, default 1), `select-index`, `reopen-closed`, `focus-chrome`, `focus-page`, `find`,
`stop-find`, `print`, `page-command` (`manager.runPageCommand`), `toggle-devtools`, `rename`, `pip-state`, `pip-toggle`, and the downloads shelf
`download-list`, `download-open`, `download-show`, `download-cancel`, `download-clear`
(the chrome's popup; the downloads page has its own channels, see
[DownloadsIpcHandlers](../downloads/DownloadsIpcHandlers.md)).

`ipcMain.on`: `tab-view:set-bounds`, `notification-intercepted`
([TabNotificationRelay](TabNotificationRelay.md)) and `tab-view:editor-keys` (an app page says when a code editor
on it takes or gives up the keyboard: `manager.setEditorKeys(sender, on)`), and `tab-view:key-unclaimed` from the tab
preload (`manager.runUnclaimedKey(sender)`, [PageFirstKeys](PageFirstKeys.md)).

`create` (opens in the sender's window), `cycle`, `select-index`, `reopen-closed`, `focus-chrome`,
`focus-page` and `set-bounds` act on the sender's window; the rest take a tab id.

`navigate`, `reload`, `hard-reload`, `go-back`, `go-forward` and `go-to-index` go through
`manager.chromeNavigation`: the chrome asked for them, so the page they act on takes the keyboard when it is
the one on screen.
