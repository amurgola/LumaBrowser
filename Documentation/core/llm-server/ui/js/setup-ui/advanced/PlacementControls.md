# PlacementControls

`core/llm-server/ui/js/setup-ui/advanced/PlacementControls.js`

The control row: save the layout with auto-start and auto-stop, start or stop every server, reset to automatic.

## Methods

- `data()`: the control row's view values. The auto-start and auto-stop fields are only written when the saved
  config object changed, so what the user typed survives a canvas redraw (a drag) until Save.
- `save()` (reads the typed values through `view.controlValues()`), `autoArrange()`, `lifecycle('start'|'stop')`
  (re-reads the snapshot 1.5 s later).
- After a save the snapshot is read again, so the canvas shows which running models the new layout has not moved
  yet ([PlacementStaleNotice](PlacementStaleNotice.md)); the status line then reads "Saved." plus a pointer to
  that notice.

## Globals

None.

## Shared look (2026-11-29)

The row is `.luma-btn` buttons (Save layout is the view's one primary), `.luma-check` labels and a `.luma-field-input`
for the auto-stop minutes.
