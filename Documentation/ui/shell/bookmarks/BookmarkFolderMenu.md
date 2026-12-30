# BookmarkFolderMenu

`ui/shell/bookmarks/BookmarkFolderMenu.js`

A folder dropdown (and the bar's overflow menu) in the overlay; picking a nested folder opens it in the same place.

## Methods

- `open(folder, anchorEl)`, `surface(children)` (a `folder` surface: one row per child with its favicon or the folder symbol, see [OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md)), `pick(index, host)`.
- The folder symbol is `FaviconTemplates.FOLDER_SVG` / `FOLDER_ICON` ([FaviconTemplates](../favicons/FaviconTemplates.md)).

## Globals

None.
