# FilesPageBridge

`core/browser/tab-preload/FilesPageBridge.js`

Exposes `window.lumaFiles` through contextBridge, only when the page is `luma://files`. Installed by
[TabPreload](TabPreload.md), so a files tab runs in Chromium's sandbox with the same preload as every tab. Main also
checks the sender ([FilesIpcHandlers](../../files/FilesIpcHandlers.md)).

`start`, `list`, `find`, `preview`, `open`, `reveal`, `copyPath`, `createFolder`, `rename`, `trash`,
`openTerminal` and `setView` each take one object and resolve main's answer (`CALLS` maps them to their `core.files.*`
channels). `onEvent(listener)` gets `{ type: 'changed', path }` when the folder in view changed on disk.

## Methods

- `FilesPageBridge.install(contextBridge, ipcRenderer, window)` -> whether it exposed the bridge.
