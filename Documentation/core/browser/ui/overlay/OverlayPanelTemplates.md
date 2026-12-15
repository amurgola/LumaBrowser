# OverlayPanelTemplates

`core/browser/ui/overlay/OverlayPanelTemplates.js`

The overlay's two panels as ResonantJs templates, registered by [OverlayView](OverlayView.md): the downloads
popup (`surface:downloads`, whose rows are `menuRow` kinds: `menuRow:dlTitle` with Clear, `menuRow:download` with
its bar and `downloadAction` buttons, `menuRow:note`, plus the menu's separator and items) and the notification
dock's open list (`surface:dock`: `dockHead` Clear and `dockHead:notif-minimise`, `dockRow` entries with
`dockAction` buttons, `dockRow:earlier`, `dockEmpty`). Row fields are in [OverlayUi](OverlayUi.md); styles in
`css/overlay-downloads.css` and `css/overlay-notification-dock.css`.

## Hover labels

Hover labels come from [OverlayTips](OverlayTips.md), never a `title`: a download action shows its `title` (`TIP`), a download's name its `path` (`tipPath`), the dock's Minimise its fixed label (`tipFixed`), an entry's text its `message` only while the four-line clamp cuts it (`tipMessage`).
