# BookmarkMerge

`core/bookmarks/file/BookmarkMerge.js`

Decides what an imported file adds to the bookmarks there are, without writing.

## Methods

- `BookmarkMerge.plan(fileNodes, existing)` takes [BookmarkFileParser](BookmarkFileParser.md)'s nodes and
  `BookmarkService.getTree()`. Returns `{ additions: [{ parentId, nodes }], bookmarks, folders, duplicates, refused }`;
  `additions` is what `BookmarkService.addTrees` takes.

## Where things go

The bookmarks bar is the whole tree here, so the file is first laid out for it: the contents of the old browser's
toolbar folder, then one folder "Other bookmarks" with everything else (Firefox's own "Other Bookmarks" is unwrapped
into it).

- No bookmarks yet: that goes on the bar.
- Otherwise it goes into one folder, "Imported", at the end of the bar. The same folder is used again next time.

## What is left out

- A link whose address is already in the same folder. For an import into "Imported" the same place on the bar counts
  too, so importing a file twice adds nothing even when the first time filled an empty bar. Two equal links in one
  folder of the file are both kept.
- A folder that is on the bar already and has nothing new.
- Addresses only the other browser can open (`chrome:`, `edge:`, `brave:`, `opera:`, `vivaldi:`, `about:`, `place:`,
  extension pages), `javascript:` and `data:`, and links with no address. They are counted in `refused`.
