# BookmarksBar

`ui/shell/bookmarks/BookmarksBar.js`

The bookmarks bar: nodes with favicons, the "»" overflow menu, re-render on resize, and the show/hide preference.

## How it is drawn

A [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) mounted on `#bookmarksBar` the first
time `render()` or `applyVisibility()` runs; its bindings are in `index.html`. `#bookmarksBarItems` is the `items`
list (`res-container`, so the rows are its children and no placeholder sits beside them), and `barHidden` draws the
bar's `bd-hidden` class (the show/hide preference). The `items` list holds one row per top-level node (`key` = node id) plus a trailing overflow
row, each drawn by the template its `type` names (`res-use-by="type"`): `barItem` for a bookmark (favicon from
[FaviconTemplates](../favicons/FaviconTemplates.md), label, its URL as the tooltip), `barItem:folder` (folder icon,
label, caret) and `barItem:overflow` (the "»" button). The empty tree shows the `barEmpty` hint. Every item keeps
`data-id`, `data-type` and `draggable="true"`; right-click, the drag events and the drop-target mark are bound in
the template and handled by [BookmarkDragDrop](BookmarkDragDrop.md) with the row. A redraw keeps the elements.

`collapseOverflow()` hides items from the right (the row's `hidden`, drawn with `res-display`) behind the overflow
button until the bar fits, drawing and measuring after each step, and keeps the hidden nodes in `overflowNodes` for
the "»" menu.

## Methods

- `install()`, `render()`, `collapseOverflow()`, `applyVisibility(show)`, `overflowNodes`.

## Globals

None directly.
