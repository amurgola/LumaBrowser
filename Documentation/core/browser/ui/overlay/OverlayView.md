# OverlayView

`core/browser/ui/overlay/OverlayView.js`

The ChromeOverlay layer's display: one ResonantJs view over `#root` that draws the surface main pushes (see the
data contract in [OverlayUi](OverlayUi.md)), reports its height, moves the keyboard-active row and draws its rows'
hover label for [OverlayTips](OverlayTips.md).

## Methods

- `new OverlayView(root, api, win, input)`, `attach()`: mounts the view (markup: one `res-container` list of at
  most one surface, drawn by `res-use-by="kind"`, then the `.bd-row-tip` label bound to `tipText` and `tipStyle`;
  templates: `OverlayMenuTemplates`, `OverlayPanelTemplates`, `OverlayPromptTemplates`, `OverlaySetupTemplates`, `OverlayZoomTemplates`;
  handlers: `input.handlers()`, the tips' handlers and `iconFailed`) and listens to `onContent` and `onSetActive`.
  `win` also supplies `setTimeout`, `clearTimeout`, `innerWidth` and `innerHeight` for the label.
- `render({ surface, maxHeight, redrawn })`: closes the hover label, draws the surface (none: the layer empties), carrying
  `draft` over from the surface on show when the key is the same; measures after two animation frames. With
  `redrawn` (main says the popup on show was drawn again in place) the label stays, shown or still waiting, as long
  as its element is still there (`OverlayTips.hideIfOrphaned`), so a download's path can be read while its row
  keeps updating.
- `current()`: the surface on show, or `null`.
- `measure()`: body height (or `#root` scrollHeight) to `api.measure`.
- `setActive({ activeIndex })`: sets `active` on the row of `surface.rows` with that `index` and scrolls to it.
