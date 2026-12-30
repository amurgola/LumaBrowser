# FilesPage

`core/files/FilesPage.js`

The files page at `luma://files/`: its address, the test that tells its tab from any other tab, and the folder it is
served from. The page is a regular tab, and its address alone is enough to reopen the same view:
`?path=` is the folder it shows (the user's home without one) and `?select=` the name of an entry to pick out in it.

- **Files.** `ui/files` is the page ([files](../../ui/files/files.md)), served through
  [LumaPageFolder](../browser/LumaPageFolder.md). [LumaPages](../browser/LumaPages.md) registers the route with the
  other `luma:` pages.
- `isFiles(url)` is what the rest of the app asks: the IPC sender check ([FilesPageViewers](FilesPageViewers.md)) and
  the page tools' refusal ([TabManager](../browser/TabManager.md)).

## Methods

- Statics: `isFiles(url)`, `url({ path, select })`, `routes()` (for `protocol.registerSource`),
  `serve(url, fetchFile)` (the handler fallback). The page reads its own address
  ([FilesAddress](../../ui/files/FilesAddress.md)).
- Constants: `HOST`, `URL`, `TITLE`, `DIR`, `INDEX`.
