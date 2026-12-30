# FileEntry

`core/files/FileEntry.js`

One file or folder as the files system hands it out. The same record goes to the files page, to a search result and to
a model's tool call: `{ name, path, kind, folder, size, modifiedMs, hidden, link }`.

- `kind` is a [FileKinds](FileKinds.md) word, `folder` for a folder.
- `size` is null for a folder. For something that cannot be read (a broken link, a file the user may not see) `size`
  and `modifiedMs` are null.
- `hidden` is true for a name with a leading dot and for the names an operating system keeps for itself
  (`SYSTEM_NAMES`: `desktop.ini`, `thumbs.db`, `.ds_store` and the like), in any case.
- `link` says the path itself is a symbolic link; the other facts are then those of what it leads to.

[FolderListing](FolderListing.md) makes the entries.

## Methods

- `FileEntry.from(filePath, stat, { link })` -> the record. `stat` is an `fs.Stats` or null.
- `FileEntry.isHidden(name)`.
- `FileEntry.compare(a, b)`: folders first, then by name ("file2" before "file10"), ignoring case.
