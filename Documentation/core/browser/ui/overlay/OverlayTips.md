# OverlayTips

`core/browser/ui/overlay/OverlayTips.js`

The ChromeOverlay layer's own hover label for its rows and buttons, in place of the operating system's tooltip
(the owner does not accept the system tooltip in the browser chrome). It looks like the toolbar's labels: the
style is [ToolbarTips](../../../../ui/shell/nav/ToolbarTips.md)`.RULES`, wrapped to the layer's width.
[OverlayView](OverlayView.md) owns it and draws it as the `.bd-row-tip` element of its view.

## Methods

- `new OverlayTips(win, layer)`: `win` supplies `setTimeout`, `clearTimeout`, `innerWidth`, `innerHeight`;
  `layer.draw(state)` writes `{ tipText, tipStyle }` into the view and draws it, `layer.element()` is the label.
- `attach(doc)`: a mousedown or a key anywhere in the layer closes the label.
- `handlers()`: what the templates name on `mouseenter` and `mouseleave`:
  - `tip`: the row's `title`; shown when it differs from the row's `label`, or when the label is cut off.
  - `tipPath`: the row's `path` (a download), always.
  - `tipMessage`: the row's `message` (a dock entry), only while it is cut off.
  - `tipName`: the row's `name` (an island icon button), always.
  - `tipFixed`: a fixed label by the item's `action` (`FIXED`: `notif-minimise` "Minimise (Esc)", `setup-open`
    "See what this does").
  - `tipEnd`: the pointer left the element.
- `hide()`: closes the label at once ([OverlayView](OverlayView.md) calls it for every new surface).
- `hideIfOrphaned()`: closes the label only when its element is no longer on the page; called after a popup was
  redrawn in place, where the label otherwise stays.

## Timing and placement

The label appears after `ToolbarTips.DELAY_MS`, or at once within `ToolbarTips.WARM_MS` of the last one closing,
as on the toolbar. It is drawn unseen first and measured, then placed centered under the element
(`ToolbarTips.GAP` below it) and kept `MARGIN` pixels inside the layer; when it does not fit below, it goes above.
The layer is only as big as its popup, so a label taller than the room around a one-row popup overlaps the row.
Measuring and placing are layout work (UI exceptions, kind 7); the words and style are view data.

"Cut off" is measured: the element or something inside it is wider or taller than its box (`scrollWidth` /
`scrollHeight` over `clientWidth` / `clientHeight`).
