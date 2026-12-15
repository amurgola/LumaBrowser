# VaultIndex

`extensions/notes/links/VaultIndex.js`

Every note in memory (title, text, modified time, links), kept by [NoteService](../vault/NoteService.md). Resolves a link target to a note path: with a folder in it, by path; else by title; ignoring case; when several notes share a title the one nearest the vault's top wins (then by path). Backlinks are found by resolving every link of every other note (lookups by title and path are maps).

## Methods

- `has`, `get`, `paths`, `entries`, `set(path, text, modifiedMs)`, `remove(path)`, `rename(from, to, modifiedMs)`.
- `resolve(target)` -> path or null.
- `backlinks(path)` -> `[{ path, title, line }]` from other notes, by title.
- `linkersOf(path)` -> paths of notes (itself included) with a link to it.
