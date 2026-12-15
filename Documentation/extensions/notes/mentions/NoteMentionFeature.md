# NoteMentionFeature

`extensions/notes/mentions/NoteMentionFeature.js`

Notes as a feature of the app's text editor ([EditorFeatureRegistry](../../../core/text-editor/EditorFeatureRegistry.md) contract): in every editor of the app, `@` and some letters of a note's title offer the note (`source: 'notes'`, `kind: 'note'`, id its path, hint `Note` or `Note in <folder>`); a bare `@` offers none, leaving the menu to the other sources. Its context is `The note "<title>":` and the text, cut at 8000 characters.

## Methods

- `constructor({ notes })`; `contract()` -> `{ id: 'notes.mentions', label, mentions: { search, context } }`.
