# FilesIpcHandlers

`core/files/FilesIpcHandlers.js`

IPC for the files system. A refused call answers null.

- **From a files page** (a sender whose URL is `luma://files`, so no website can reach a file through these):
  `core.files.start` (the places, the drives and how the user likes a folder shown), `list` (which also makes the page
  follow that folder, see [FilesPageViewers](FilesPageViewers.md)), `find`, `preview`, `open`, `reveal`,
  `copyPath`, `createFolder`, `rename`, `trash`, `openTerminal` (a terminal tab in a folder) and `setView` (hidden
  files, the sort order).
- **From a window's chrome:** `core.files.openPage` opens a files tab in the window that asked; `core.files.settings`
  and `core.files.setSettings` read and change the AI access switch
  ([FilesAgentSwitch](../../ui/shell/settings/general/FilesAgentSwitch.md)). A files page cannot change that switch:
  its `setView` passes on nothing else.

A page's new `find` ends its older one. What a page opens lands in the window its tab is in.

Controller only: it checks the sender and routes to [FilesService](FilesService.md), [FileOpener](FileOpener.md),
[FilesSettings](FilesSettings.md) and FilesPageViewers.

## Methods

- `new FilesIpcHandlers({ service, viewers, opener, settings, openTerminal, getTabViewManager, ipc })`, `register()`.
