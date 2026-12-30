# FilePlaces

`core/files/FilePlaces.js`

The places a file explorer starts from: the user's home, then Desktop, Documents, Downloads, Pictures, Music and
Videos as the operating system names them (Electron's `app.getPath`). A folder that does not exist is left out, and so
is one the system points at the home folder itself. The drives beside them are [FileVolumes](FileVolumes.md).

## Methods

- `new FilePlaces({ getPath, exists, home })`.
- `home()` -> the user's home folder.
- `list()` -> `[{ id, label, path }]`, home first.
