# NotesPage

`extensions/notes/ui/page/NotesPage.js`

Entry of the notes page (`index.html`, `page.css`): the vault's tree with search, New note and New folder down the left ([NoteTree](NoteTree.md), [SearchResults](SearchResults.md)); the open note's title (renamed in place on change or Enter) over the note in a core [BlockDocument](../../../../core/llm-server/ui/js/editor/blocks/BlockDocument.md); the notes linking to it on the right ([BacklinksPanel](BacklinksPanel.md)); the status and the vault folder at the bottom.

The page's markup (in `index.html`) is one [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) mounted on the body, its state the parts' `STATE` objects plus `shown` (`note` or `empty`), `title` (the title box), `folderFormOpen`, `folderName`, `statusText` and `vaultText`. Its handlers route presses and keys: `pickRow`, `openResult`, `openBacklink`, `searchKey`, `rename`, `titleKey`, `deleteNote`, `newNote`, `newFolder`, `submitFolder`, `folderKey`. The note itself is the block editor's own markup; a press on a link in a rendered block is the one listener left on `#nt-doc`.

## Behaviour

- Opens the note open last time (`luma.notes.open` in localStorage), else the first in the tree; an empty vault shows how to start.
- Saves 600 ms after the last edit, and before switching, renaming, following a link or making a note; never when the text equals what was last read or saved.
- Each block editor gets `client: EditorClient.shared()`, the context `{ contextType: 'text', tools: ['suggestion', 'rewrite'], initiator: Notes page }`, the core features `suggestion` and `selection`, a [WikilinkFeature](WikilinkFeature.md) and a [NoteSoFarFeature](NoteSoFarFeature.md) with the text above the block.
- Rendered blocks show links through [Wikilinks](Wikilinks.md)`.render`; a press on one follows it (`/link`), making the note when missing, then opens it.
- New note goes in the folder last picked in the tree or the open note's folder, and selects the title to type over. New folder asks for the name in place. Delete asks first.

## Methods

- `constructor({ documentRef, storage, api, editorClient, Resonant, confirm, saveDelayMs, searchDelayMs })`; `start()`, `stop()`.
