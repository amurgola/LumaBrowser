# NotesExtension

`extensions/notes/NotesExtension.js`

Main-process side of Notes: builds the vault ([VaultLocation](vault/VaultLocation.md), [VaultRepository](vault/VaultRepository.md), [NoteService](vault/NoteService.md)), the tab opener ([NotesTabs](NotesTabs.md)) behind the IPC `open`, and registers [NoteMentionFeature](mentions/NoteMentionFeature.md) with `context.textEditor.registerFeature` (core removes it with the extension). A host without `context.textEditor` is refused with `NEEDS_CORE_EDITOR`.

## Methods

- `constructor({ userDataDir })`: the folder the default vault goes in (the app's userData when left out).
- `activate(context)` -> `{ notes, tabs, gatewayInfo }`, the routes' `extensionApi`.
- `deactivate()`, `getApi()`.
