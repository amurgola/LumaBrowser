# BookmarkFileWriter

`core/bookmarks/file/BookmarkFileWriter.js`

Writes the bookmark tree as a Netscape bookmark file.

## Methods

- `BookmarkFileWriter.write(nodes)` takes `BookmarkService.getTree()` and returns the file's text.

## The format

- The top level is one folder marked `PERSONAL_TOOLBAR_FOLDER="true"`, because it is the bookmarks bar: the other
  browser puts it on its own bar.
- One item per line, as Chrome's line-based reader needs. Line breaks in a title become spaces.
- `ADD_DATE` in seconds from `createdAt`, left out when that is not a time.
- `&`, `<`, `>` and both quotes are escaped in titles and addresses.
