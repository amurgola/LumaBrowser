# FolderListing

`core/files/FolderListing.js`

Reads one folder into entries ([FileEntry](FileEntry.md)), folders first, then by name. Details are asked for 64 entries
at a time (`STAT_BATCH`). A folder with more than 5000 entries (`MAX_ENTRIES`) is cut to the first 5000 the file system
names, and says so. An entry that cannot be read is still listed, without its size and date.

## Methods

- `new FolderListing({ fs, maxEntries })`.
- `list(dir)` -> `{ entries, total, truncated }`; throws what the file system throws for a folder that cannot be read.
- `entry(filePath)` -> one entry; throws when nothing is there.
