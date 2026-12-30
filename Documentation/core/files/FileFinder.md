# FileFinder

`core/files/FileFinder.js`

Finds files and folders by name under a folder, for [FilesService](FilesService.md)`.find`. The words or the pattern
are a [FileNameQuery](FileNameQuery.md); only names are looked at, never what is inside a file.

- **Nearest first.** Every folder of one depth is read before any folder below it.
- **What it stays out of.** Hidden files and folders, and `HEAVY_FOLDERS` (`node_modules`, `__pycache__` and the
  Windows system folders), unless `hidden` is set. `SYSTEM_FOLDERS` (`/proc`, `/sys`, `/dev`, `/run`, `/snap`, `/tmp`,
  `/var/tmp`, `/lost+found`) are never entered from above; a search that starts in one of them does read it. A link to
  a folder is matched by its name but not entered.
- **Budget.** The walk ends after `BUDGET_MS` (6 seconds) or `MAX_SCANNED` names, or when `isCancelled()` says the
  answer is no longer wanted. `complete` is then false.
- **Bursts.** Folders are read for `BURST_MS` (8 ms) at a time with a pause between, so the main process keeps
  answering.
- **Order.** Closest name first, then the nearest folder, then by name. At most `MAX_CANDIDATES` matches are remembered;
  `limit` of them are returned (200 unless asked, at most 1000), read into entries by
  [FolderListing](FolderListing.md)`.entry`. A match that vanished meanwhile is left out, and so is a folder that
  cannot be read.

## Methods

- `new FileFinder({ listing, files, now, pause })`.
- `find({ root, query, kind, hidden, limit, budgetMs, isCancelled })` -> `{ matches, scanned, complete }`.
