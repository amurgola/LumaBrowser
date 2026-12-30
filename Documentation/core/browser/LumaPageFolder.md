# LumaPageFolder

`core/browser/LumaPageFolder.js`

One `luma:` page served from one folder. A page class
([DownloadsPage](downloads/DownloadsPage.md), [FilesPage](../files/FilesPage.md)) builds one from its host, its folder
and its index file, and answers its own `routes()` and `serve()` with it, so the rule for which files a page may serve
is written once. [LumaPages](LumaPages.md) registers the routes of every page together.

## Methods

- `new LumaPageFolder({ host, dir, index })`.
- `routes()`: the one route for `protocol.registerSource`,
  `{ match: { host }, source: { type: 'directory', root: dir, index } }`.
- `serve(url, fetchFile)`: the same mapping for an Electron without `registerSource`. `fetchFile(fileUrl)` returns a
  Response (Electron's `net.fetch`); a URL that names no file of the folder is answered with a 404.
- `fileFor(url)`: the file a URL names, or null for another host, a path that leaves the folder, or a string that is
  no URL. `/` is the index file.
