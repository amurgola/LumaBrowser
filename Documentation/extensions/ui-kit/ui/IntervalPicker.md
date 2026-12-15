# IntervalPicker

`extensions/ui-kit/ui/IntervalPicker.js`

The `.luma-interval` schedule control: a preset select with a Custom option that
reveals a minutes field. The markup is FieldTemplates' `intervalControl`
template (the same one the `field:interval` form field draws), in a
ResonantView of its own, so there is one implementation of the control.

## Methods

- `IntervalPicker.mount(host, selectedMs, { id })`: draws the control into
  `host` (a list of one row in a `display: contents` slot, `.luma-interval-slot`)
  and returns `{ get(), set(ms) }` in milliseconds. `id` names the control
  (`<id>`) and its boxes (`<id>-select`, `<id>-custom`). A preset value selects
  it; another non-zero value selects Custom with its minutes; nothing selects
  every hour. The values live in the view's row: `get` reads the user's choice
  (Custom is at least one minute), `set` writes it and draws at once (a
  non-preset switches to Custom, `0` meaning 10 minutes).
- `IntervalPicker.format(ms)`: `'every 5 minutes'` for presets, else
  `'every 45s'`, `'every 2 min'`, `'every 1.5 h'`; `''` for none.
- `IntervalPicker.PRESETS` (every minute to every 24 hours), `DEFAULT_MS` (1 h).

## Globals

None.
