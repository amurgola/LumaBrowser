# CodeFolders

`extensions/site-extensions/files/CodeFolders.js`

The folders the Code editor opens: one per site extension, `<app data>/site-extensions/<extension id>/`, holding
its CSS in `style.css` and its JavaScript in `script.js`. Only reads and writes; what a change means is
[CodeFolderSync](CodeFolderSync.md)'s.

## Methods

- `new CodeFolders(rootDir = CodeFolders.defaultRoot())`. `defaultRoot()`: `site-extensions` under Electron's
  `userData` (which is `LUMA_DATA_DIR` when that is set); a temporary folder outside the app.
- `folderOf(id)`: the extension's folder. The id keeps only `[A-Za-z0-9_-]`, so a name can never climb out of the
  root; an id with nothing left throws.
- `exists(id)`.
- `create({ id, css, js })`: makes the folder with both files. A part the extension has no code for is an empty
  file, so it can be given some.
- `write({ id, css, js })`: writes each file whose code differs from the extension's; true when one was written.
  Space around the code does not count (the store keeps code trimmed, an editor ends a file with a newline), so a
  file is left exactly as the user saved it unless its code really differs.
- `read(id)`: `{ css, js }` as the files hold them, a missing file as no code; null when the folder is gone.
- `remove(id)`.
