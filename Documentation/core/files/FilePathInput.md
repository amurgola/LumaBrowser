# FilePathInput

`core/files/FilePathInput.js`

Turns what a person or a model writes for a location into one absolute path. [FilesService](FilesService.md) sends
every location through it, and the rest of the files system works on its answer.

It reads `~` and `~/Documents`, a `file:` address, a path in quotes, a drive letter alone (`D:`), an absolute path, and
a relative name, which is read against the folder in view or else the user's home. The answer has no trailing
separator, except on a root.

## Methods

- `new FilePathInput({ home, pathApi })`; `pathApi` is Node's `path`, or its `win32` or `posix` form in tests.
- `resolve(text, base)` -> the absolute path, or null when the text names no location.
- `parentOf(filePath)` -> the folder a path is in, or null at the top.
