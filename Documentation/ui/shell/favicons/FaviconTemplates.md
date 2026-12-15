# FaviconTemplates

`ui/shell/favicons/FaviconTemplates.js`

The favicon of a bookmark or history row as a ResonantJs template piece, shared by
[BookmarksBar](../bookmarks/BookmarksBar.md), [BookmarkManager](../bookmarks/BookmarkManager.md) and
[HistoryModal](../history/HistoryModal.md), and by the chrome overlay's menu, folder and suggestion rows
([OverlayMenuTemplates](../../../core/browser/ui/overlay/OverlayMenuTemplates.md)).

- `FaviconTemplates.ICON`: an `img.bookmark-favicon` shown while the row's `iconSrc` is set, and the
  `.bookmark-favicon.bd-fallback` letter badge (the row's `letter`) otherwise; a row with neither (a menu row with a
  symbol) shows nothing. A row gets both properties from
  [FaviconCache](FaviconCache.md) `rowIcon(url, title)`.
- `FaviconTemplates.errorHandler(favicons, redraw)`: the handler a view registers as `iconFailed` (the icon's
  `res-onerror`). It marks the failed icon with `favicons.markBroken(src)` and calls `redraw()`, which draws the rows
  again with their letters.
- `FaviconTemplates.FOLDER_SVG`: the folder symbol's markup; `FOLDER_ICON` the same in the bookmark-favicon box
  (bookmarks bar, bookmark manager, overlay folder rows).
