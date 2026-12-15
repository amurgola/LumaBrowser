# SearchResults

`extensions/notes/ui/page/SearchResults.js`

The search box: 200 ms after typing stops it lists matching notes (`searchRows`, with the matching line or the folder) in place of the tree, or says none match; Escape or an empty box brings the tree back. It follows `searchQuery` (the box) and writes `searching`, `searchRows` and `noMatches` into the page's view ([NotesPage](NotesPage.md)); the page's `openResult` handler opens the note pressed and its `searchKey` handler calls `clear()` on Escape.

## Methods

- `SearchResults.STATE`: the view variables it follows and writes, with their starting values.
- `constructor(view, { search, delayMs })`; `clear()`, `stop()`.
