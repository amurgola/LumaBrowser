# NoteTree

`extensions/notes/ui/page/NoteTree.js`

The vault's folders and notes as one list in the page's view (`treeRows`, see [NotesPage](NotesPage.md)), indented by depth (`nt-depth-N` classes up to 8). A press on a folder folds or unfolds it and makes it the folder new notes and folders go in (marked `is-current`); a press on a note opens it (marked `is-active`; its folder becomes the current one). It also knows every note's title and path, for marking links to missing notes.

## Methods

- `NoteTree.STATE`: the view variable it writes.
- `constructor(view, { open })`; `show(tree, openPath)`, `mark(path)`, `pick(row)` (the page's `pickRow` handler).
- `folder()`, `has(key)` (a [Wikilinks](Wikilinks.md)`.key`), `hasNote(path)`, `firstNote()`.
