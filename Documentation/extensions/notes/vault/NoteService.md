# NoteService

`extensions/notes/vault/NoteService.js`

The writer's notes as plain Markdown files in the vault, titled by file name; all the extension's file logic. Its [VaultIndex](../links/VaultIndex.md) catches up with the disk (by modified time) before each answer that needs every note, so notes edited outside the app are found. Operations run one at a time.

## Behaviour

- `save` reads the note first and writes only when the text differs.
- `create` gives a title already taken in that folder (any letter case, as links ignore case) a number: Untitled, Untitled 2.
- `rename` keeps the folder; every link that resolves to the note, in every note (its own too), is rewritten to the new name, keeping a heading and shown text, and a link written as a path stays a path ([WikilinkParser](../links/WikilinkParser.md)`.retarget`). A taken title is refused.
- `remove` moves the note to the vault's `.trash` folder; links to it stay and show it as missing.
- `openLink` resolves a target; when no note has that name it makes one (and the folders a path target names).

## Methods

- `constructor({ repository, index })`.
- `vault()` -> `{ folder }`; `tree()` -> nested `{ type: 'folder', path, name, children }` and `{ type: 'note', path, title }`, folders first, then notes, by name.
- `read(path)` -> `{ path, title, text }`; `save(path, text)` -> `{ path, saved }`.
- `create({ folder, title, text })` -> `{ path, title }`; `createFolder({ parent, name })` -> `{ path }`.
- `rename(path, title)` -> `{ path, title, updated }`; `remove(path)`.
- `search(query, { titlesOnly, limit })` ([NoteSearch](../search/NoteSearch.md)); `backlinks(path)` -> `[{ path, title, line }]`; `openLink(target)` -> `{ path, title, created }`.
