# BookmarkFileParser

`core/bookmarks/file/BookmarkFileParser.js`

Reads the Netscape bookmark file (Chrome, Edge, Firefox, Brave, Vivaldi, Safari) into a plain tree. The markup is split
by the shared [HtmlTokenizer](../../shared/content/HtmlTokenizer.md), so nothing in the file is run or fetched.

## Methods

- `BookmarkFileParser.parse(text)` returns the top-level nodes: folders
  `{ type, title, createdAt, toolbar, unfiled, children }` and bookmarks `{ type, title, url, createdAt }`. Throws when
  neither the doctype nor a `<DL>` is within the first 4 KB. Every address is returned as written;
  [BookmarkMerge](BookmarkMerge.md) decides which are kept.

## What it tolerates

- Missing `</A>`, `</H3>`, `</DL>` and `<p>`: any tag of the format ends the title being read. Extra `</DL>` are ignored.
- Any letter case, a BOM, CRLF, entities, `<HR>` separators, `<DD>` descriptions (left out) and `ICON` data.
- A folder heading with no list after it is an empty folder.
- `ADD_DATE` that is missing, zero, in the future or in another unit gives `createdAt: null`.
- Folders nested deeper than 64 are flattened into the deepest one kept, with their links.

Measured in Node 26: 53 MB with 20,000 icons in 0.14 s, 44 MB with 300,000 links in 1.1 s.
