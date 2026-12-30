# FileOperations

`core/files/FileOperations.js`

The changes the files system makes on disk: a new folder, a new name, a move to the system's trash (Electron's
`shell.trashItem`). A name that is taken is refused, so these never overwrite anything, and nothing is deleted for
good. Only the files page reaches them ([FilesIpcHandlers](FilesIpcHandlers.md)); the `files_*` tools have none of
them.

The rule for names is the same on every operating system, so a file made here can be copied anywhere: not empty, none
of `\ / : * ? " < > |` or control characters, not `.` or `..`, and no dot at the end.

## Methods

- `new FileOperations({ fs, trash })`.
- `createFolder(parent, name)` -> the new folder's path; `rename(filePath, name)` -> the new path (the same path when
  the name did not change). Both throw an Error with a message for the user when the name is bad or taken.
- `trash(filePath)`.
- `FileOperations.nameProblem(name)` -> why a name cannot be used, or null.
