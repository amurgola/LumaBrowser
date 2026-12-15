# SettingToggle

`ui/shell/settings/general/SettingToggle.js`

The `res-onchange` handler of an autosaving switch drawn by a view. It saves through [BoundSave](BoundSave.md) (the Saved tick; on a refused or failed write the old value back in the view and the error under the row), so the two share one save path. Used by [TelemetrySwitch](TelemetrySwitch.md), [PromptApiSwitch](PromptApiSwitch.md) and [CliShimSwitch](CliShimSwitch.md).

## Methods

- `SettingToggle.handler(state, name, write, feedback, after)`: the `res-onchange` handler of a switch bound two-way to the view variable `name`; `state()` returns the view's state; `write(next)` the IPC call; `after(value, result)` runs with the value the switch ends on.

## Globals

None.
