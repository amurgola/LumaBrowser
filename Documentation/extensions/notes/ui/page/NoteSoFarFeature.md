# NoteSoFarFeature

`extensions/notes/ui/page/NoteSoFarFeature.js`

An [EditorFeature](../../../../core/llm-server/ui/js/editor/EditorFeature.md) that gives a block editor's tools the note above the block through `contexts()`: `{ label: 'The note "<title>" so far, above the part being written', text }`, the end kept (6000 characters) when long, nothing for the first block. The title is read when asked, so a rename shows.

## Methods

- `constructor({ title, textBefore })`: `title()` -> the note's title now.
- `contexts()`; `ID` (`notes.note-so-far`), `MAX_CHARACTERS`.
