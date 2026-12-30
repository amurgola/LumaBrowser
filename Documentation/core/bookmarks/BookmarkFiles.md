# BookmarkFiles

`core/bookmarks/BookmarkFiles.js`

Bookmarks in and out as the HTML file every browser reads and writes. The format is
[BookmarkFileParser](file/BookmarkFileParser.md)'s and [BookmarkFileWriter](file/BookmarkFileWriter.md)'s, where an
import lands is [BookmarkMerge](file/BookmarkMerge.md)'s, and the writing goes through
[BookmarkService](BookmarkService.md) `addTrees`. The dialogs are
[BookmarkFileIpc](../browser-data/BookmarkFileIpc.md)'s.

## Methods

- `new BookmarkFiles(bookmarkService, { files })`; `files` is `fs.promises` (a test seam).
- `importFrom(filePath)` resolves `{ bookmarks, folders, duplicates, refused }`: added, added, already there, and
  addresses that cannot be opened here.
- `importText(text)` the same for text already read. All rows are written in one transaction, or none.
- `exportTo(filePath)` writes the whole tree. "Open on startup" has no place in the format and is not kept.
