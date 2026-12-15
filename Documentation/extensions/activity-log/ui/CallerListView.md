# CallerListView

`extensions/activity-log/ui/CallerListView.js`

The Activity Log per-caller toggle list and the viewer's caller filter as
ResonantJs pieces, drawn by the [ActivityLogTab](ActivityLogTab.md) view.

## Members

- `ROW`, `EMPTY`, `TEMPLATES` (`alCallerRow`, `alNoCallers`): one
  `.al-caller-row` label (name, id, source, description when present) with a
  switch bound two-way to the row's `checked`; its change calls the view's
  `toggleCaller` handler with the row. While the master switch is off the row
  gets `al-caller-row--disabled` and the switch is disabled. The switch is a
  `span.luma-switch` (not `UiParts.switch`, a label) because the row itself is
  the label. The empty state is the "No callers registered yet" sentence.
- `rows(callers, settings)`: the keyed rows; a caller is on unless
  `settings.enabledCallers[caller] === false`.
- `options(callers)`: the filter's `{ value, label }` options, drawn after the
  fixed `All callers` with `res-options`.
- `countText(callers)`: `N caller(s)`.
