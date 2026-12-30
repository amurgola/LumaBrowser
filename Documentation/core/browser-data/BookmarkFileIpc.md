# BookmarkFileIpc

`core/browser-data/BookmarkFileIpc.js`

IPC for importing and exporting bookmarks, registered by CoreIpcRegistrar and answered for the browser chrome only. It
owns the native dialogs; the work is [BookmarkFiles](../bookmarks/BookmarkFiles.md)'.

## Channels

Both reply in the [IpcEnvelope](../shared/ipc/IpcEnvelope.md) shape, with `canceled: true` when no file was chosen.

- `bookmarks:import-file` opens a file dialog, imports, sends `bookmarks:changed` once
  ([BookmarkChangeNotifier](BookmarkChangeNotifier.md)) and replies `{ bookmarks, folders, duplicates, refused }`.
- `bookmarks:export-file` opens a save dialog named `LumaBrowser Bookmarks <year-month-day>.html` and replies `{ path }`.
