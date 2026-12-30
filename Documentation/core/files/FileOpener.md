# FileOpener

`core/files/FileOpener.js`

Opens a file from the files page. What the browser shows by itself (`TAB_EXTENSIONS`: pictures, video, audio, PDF, web
pages, plain text, JSON, XML) opens as a `file:` address in a new tab; everything else goes to the program the
operating system uses for it. It also shows a file in the system's file manager and copies its path. The calls to the
operating system are those of the downloads list ([DownloadedFile](../downloads/DownloadedFile.md)).

## Methods

- `new FileOpener({ getTabViewManager, system })`.
- `open(filePath, { windowId, how })` -> `{ success: true, opened: 'tab' | 'system' }` or `{ success: false, error }`.
  `how` is `auto` (the rule above), `tab` or `system`.
- `reveal(filePath)`, `copyPath(filePath)`.
- `FileOpener.showsInTab(filePath)`.
