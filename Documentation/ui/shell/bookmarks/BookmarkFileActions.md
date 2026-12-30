# BookmarkFileActions

`ui/shell/bookmarks/BookmarkFileActions.js`

Runs the bookmark import and export for [BookmarkManager](BookmarkManager.md) and puts the outcome into words.

## Methods

- `new BookmarkFileActions({ tree })`.
- `importFile()`, `exportFile()` resolve a notice (`{ kind, title?, text }`, the shape `UiTemplates.notice` takes), or
  null when the file dialog was canceled. An import that added something reloads the [BookmarkTree](BookmarkTree.md).
- `BookmarkFileActions.importSummary(counts)`: "Added 5 bookmarks and 4 folders. Skipped 2 that only work in the other
  browser."

## Globals

Reads `window.bookmarksAPI`.
