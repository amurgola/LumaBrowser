# OverlayView

`core/browser/ui/overlay/OverlayView.js`

The ChromeOverlay layer's display: one ResonantJs view over `#root` that draws the surface main pushes (see the
data contract in [OverlayUi](OverlayUi.md)), reports its height, moves the keyboard-active row and draws its rows'
hover label for [OverlayTips](OverlayTips.md).

## Methods

- `new OverlayView(root, api, win, input)`, `attach()`: mounts the view (markup: one `res-container` list of at
  most one surface, drawn by `res-use-by="kind"`, then the `.bd-row-tip` label bound to `tipText` and `tipStyle`;
  templates: `OverlayMenuTemplates`, `OverlayPanelTemplates`, `OverlayPromptTemplates`, `OverlaySetupTemplates`;
  handlers: `input.handlers()`, the tips' handlers and `iconFailed`) and listens to `onContent` and `onSetActive`.
  `win` also supplies `setTimeout`, `clearTimeout`, `innerWidth` and `innerHeight` for the label.
- `render({ surface })`: closes the hover label, draws the surface (none: the layer empties), carrying `draft` over
  from the surface on show when the key is the same; measures after two animation frames.
- `current()`: the surface on show, or `null`.
- `measure()`: body height (or `#root` scrollHeight) to `api.measure`.
- `setActive({ activeIndex })`: sets `active` on the row of `surface.rows` with that `index`.
