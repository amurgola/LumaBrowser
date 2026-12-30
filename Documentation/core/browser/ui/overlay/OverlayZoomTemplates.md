# OverlayZoomTemplates

`core/browser/ui/overlay/OverlayZoomTemplates.js`

The page zoom popup (`zoom` surface) as ResonantJs templates: one row with minus, the percentage, plus and Reset,
styled by `css/overlay-zoom.css`. The data comes from [ZoomBadge](../../../../ui/shell/nav/ZoomBadge.md).

Rows, picked by `kind`: `out`, `in` and `reset` (`{ key, action, disabled }`), `percent` (`{ key, label }`).
