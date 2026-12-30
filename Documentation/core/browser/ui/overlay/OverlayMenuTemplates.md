# OverlayMenuTemplates

`core/browser/ui/overlay/OverlayMenuTemplates.js`

The overlay's list popups as ResonantJs templates, registered by [OverlayView](OverlayView.md): `surface:menu`
with its rows (`menuRow` item, `menuRow:twoLine`, `menuRow:sep`, `menuRow:heading`), `surface:folder` with
`folderRow` and `folderEmpty`, and `surface:suggestions` with `suggestion` (a page), `suggestion:navigate` and
`suggestion:search`. Row fields are in [OverlayUi](OverlayUi.md).

## Shared pieces

- `PICK`: the handlers every pickable element carries (`res.press`, `res.context`, `res.hover`); the other template
  classes use it.
- `ICON`: a row's icon, [FaviconTemplates](../../../../ui/shell/favicons/FaviconTemplates.md)' favicon with its letter
  fallback, or a trusted `svg`.
- `SEARCH_SVG`, `GLOBE_SVG`: the suggestion symbols.

- `FIT`: a menu or folder list grows to the view's `maxHeight` (what main allows) and scrolls beyond it.

## Hover labels

`TIP` (`res-onmouseenter="res.tip" res-onmouseleave="res.tipEnd"`) is on menu items and folder rows: the row's `title` becomes the overlay's own hover label ([OverlayTips](OverlayTips.md)) and its `aria-description`; no row has a `title` attribute.
