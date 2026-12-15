# NoteNames

`extensions/notes/vault/NoteNames.js`

The names in a vault: a note's title is its file name without `.md`, paths are relative to the vault with forward slashes. Refuses titles a file system cannot hold or that would break a link (`\ / : * ? " < > | [ ] # ^`, control characters, a leading dot, empty, over 120 characters), and any path that could leave the vault (`..`, `.`, hidden segments, absolute or drive paths, NUL). The first line of defence; [VaultRepository](VaultRepository.md) checks again on disk.

## Methods

- `title(value, what)` -> the trimmed name, or throws; `what` is 'note' or 'folder' for the message.
- `path(value)` -> normalised vault path ('' for the vault itself), or throws. `notePath(value)`: also must end in `.md`.
- `titleOf(notePath)`, `folderOf(path)`, `join(folder, name)`; `EXTENSION`.
