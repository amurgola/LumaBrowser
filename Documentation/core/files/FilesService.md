# FilesService

`core/files/FilesService.js`

The app's one way to the files on this computer. The files page ([FilesIpcHandlers](FilesIpcHandlers.md)) and the
`files_*` tools ([FilesMcpTools](FilesMcpTools.md)) both ask here, so they see the same thing. Published as
`global.__lumaFiles` for other code ([FilesServices](../../app/services/FilesServices.md) builds it).

Every answer is `{ success: true, ... }` or `{ success: false, error }`, with the error in words for the user
(`PROBLEMS` translates the file system's codes). A location may be written as a person would
([FilePathInput](FilePathInput.md)).

The work is done by its parts: [FilePlaces](FilePlaces.md), [FileVolumes](FileVolumes.md),
[FolderListing](FolderListing.md), [FileFinder](FileFinder.md), [FilePreview](FilePreview.md),
[FileTextReader](FileTextReader.md) and [FileOperations](FileOperations.md).

## Methods

- `new FilesService({ places, volumes, listing, finder, operations, preview, reader, input })`.
- `resolve(text, base)` -> the absolute path, or null.
- `places()` -> `{ home, places, volumes }`.
- `list(location, { base })` -> `{ path, name, parent, entries, total, truncated }`. A location that is a file fails
  with `file: { name, parent }`, so the caller can show the folder it is in.
- `info(location, { base })` -> `{ entry, parent }`.
- `find({ root, query, kind, hidden, limit, budgetMs, isCancelled })` -> `{ root, matches, scanned, complete }`; the
  user's home when no root is given.
- `preview(location)` -> `{ entry, preview }`.
- `read(location, { base, offset, maxChars })` -> `{ path, text, offset, totalChars, nextOffset, description, note }`.
- `createFolder(parent, name)`, `rename(location, name)`, `trash(location)` -> `{ path }`.
