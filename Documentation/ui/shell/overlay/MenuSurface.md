# MenuSurface

`ui/shell/overlay/MenuSurface.js`

A popup menu as the data the chrome overlay draws: a `menu` surface (contract in
[OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md)) with one row per item, separators and section headings.
Used by [PopupMenu](PopupMenu.md) for every menu, and by [DownloadsMenuSurface](../downloads/DownloadsMenuSurface.md)
for its trailing item.

## Methods

- `MenuSurface.build(items)`: items `{ action, label, sub?, title?, hint?, check?, checkLabel?, danger?, disabled?,
  icon? }`, `{ sep: true }` or `{ heading }`. `icon` is `{ iconSrc, letter }` (from `FaviconCache.rowIcon`),
  `{ letter }` or `{ svg }` (a symbol's markup). Returns `{ surface, actions }`; `actions` are the action names in
  keyboard order.
- `MenuSurface.row(item, index, position)`: one `item` (or `twoLine`, when it has `sub`) row; `index` is its
  keyboard index (`null` for a row the keyboard skips).
