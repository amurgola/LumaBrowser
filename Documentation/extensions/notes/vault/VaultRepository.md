# VaultRepository

`extensions/notes/vault/VaultRepository.js`

Repository: the vault folder's files, nothing else. Lists notes (`.md` files) and folders at every level, skipping hidden entries (`.trash`, `.obsidian`, temp files) and not following directory symlinks; reads; writes through a temp file renamed over the note; makes folders; moves; trashes into the vault's `.trash` folder under a free name. Every path goes through `ContainedPath.resolveWithin` and then the real path of its nearest existing ancestor must be inside the vault's real path, so neither `..` nor a symlink pointing outside reaches another file. The vault folder is made when missing.

## Methods

- `constructor(root)`; `root`.
- `list()` -> `[{ path, type, modifiedMs }]`.
- `read(path)`, `write(path, text)` -> modifiedMs, `exists(path)`, `makeFolder(path)`, `move(from, to)`, `trash(path)`.
