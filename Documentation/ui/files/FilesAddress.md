# FilesAddress

`ui/files/FilesAddress.js`

The files page's own address. The folder in view is written in the tab's URL (`luma://files/?path=...`), so the
browser's Back and Forward walk the folders visited, and a reload, a restored tab or a bookmark comes back to the same
folder. Main builds and reads the same address in [FilesPage](../../core/files/FilesPage.md).

## Methods

- `new FilesAddress(window)`.
- `read()` -> `{ path, select }`, each null when absent.
- `push(folder)`: a new step in the tab's history; nothing when the address already names the folder.
- `replace(folder)`: the folder's full path in place of what the address said (no path, `~`, a file's path).
- `onChange(listener)`: called with `{ path, select }` on Back and Forward.

## Globals

None; it uses the window it is given.
