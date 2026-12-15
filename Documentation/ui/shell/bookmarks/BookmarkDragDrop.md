# BookmarkDragDrop

`ui/shell/bookmarks/BookmarkDragDrop.js`

Bar drag and drop: a bookmark dropped on a folder is filed there; any other drop reorders the top level. Its methods are the bar view's drag handlers: each gets the bar row (`{ id, type, dropTarget }`) and the event, and a folder under the cursor is marked through the row's `dropTarget` (drawn as `bd-drop-target`).

## Methods

- `start(row, event)`, `end(row)`, `over(row, event)`, `leave(row)`, `drop(row, event)`.

## Globals

Reads `window.bookmarksAPI.move`.
