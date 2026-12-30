# ZoomBadge

`ui/shell/nav/ZoomBadge.js`

The zoom percentage at the end of the address bar (`#urlBarZoom`), shown while the active tab is not at 100%. A
[BoundElement](../app/BoundElement.md) (`zoomed`, `percentText`, `title`), bound in index.html. Clicking it opens a
popup with minus, the percentage, plus and Reset, and clicking it again closes it.

## Methods

- `new ZoomBadge({ store, host, tabActions })`, `install()`.
- `update(tab)`: called by [TabEventSync](../tabs/TabEventSync.md) on the active tab's state and on a tab switch, which
  covers the keyboard, Ctrl+wheel, the tab menu and a navigation to a host with another zoom. An open popup is redrawn
  in place and stays open at 100%, where the badge hides.
- `toggleMenu()`, `menuOpen`, `handleAction(payload)` (from
  [OverlayActionRouter](../overlay/OverlayActionRouter.md)): minus and plus step by 10% through `TabActions.zoom` and
  leave the popup open; Reset closes it.
- `ZoomBadge.surface(percent)`: the `zoom` surface
  ([OverlayZoomTemplates](../../../core/browser/ui/overlay/OverlayZoomTemplates.md)).
