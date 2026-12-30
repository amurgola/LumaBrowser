# preload

`preload.js`

Preload of the main browser window (`index.html`). The window is sandboxed
(Electron's default), so a preload may only require `electron`: this stays one
self-contained CommonJS file (an allowed exception to one class per file).

## Exposed worlds

`electronAPI`, `permissionPromptAPI`, `llmSlotAPI`, `llmQueueAPI`, `tabAPI`,
`historyAPI`, `bookmarksAPI`, `viewDebugAPI`, `chromeOverlayAPI`,
`browserSettingsAPI`, `browserDataAPI`, `localApiAPI`, `sharingAPI`,
`imageServersAPI`, `windowAPI`, `modelStatusAPI`, `vaultAPI`, `siteSetupAPI`, `httpAuthAPI`, `__LUMA_BOOT_START`,
`ipcBridge`. Each method maps 1:1 to an IPC channel (`invoke`, or `send` for
`tabAPI.setBounds`, `chromeOverlayAPI.*` and `permissionPromptAPI.respond`);
`on*` methods pass only the payload and return an unsubscribe function.
`ipcBridge` is the generic `invoke/send/on` passthrough extensions use.

`tabAPI.focusChrome()` (`tab-view:focus-chrome`) and `tabAPI.focusPage()` (`tab-view:focus-page`) move the
keyboard between this window's chrome and its active page ([TabActivation](core/browser/tab-view/TabActivation.md)).

`bookmarksAPI.importFile()` and `exportFile()` (`bookmarks:import-file`, `bookmarks:export-file`) show the file dialogs
in main ([BookmarkFileIpc](core/browser-data/BookmarkFileIpc.md)).

`electronAPI.getPromptApiStatus()` (`core.promptApi.getStatus`, `{ enabled, running }`) and
`electronAPI.setPromptApiEnabled(enabled)` (`core.promptApi.setEnabled`) serve the "Local model for web pages"
switch ([PromptApiSwitch](ui/shell/settings/general/PromptApiSwitch.md)).
