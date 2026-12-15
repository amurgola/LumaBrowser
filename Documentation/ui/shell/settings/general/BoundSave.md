# BoundSave

`ui/shell/settings/general/BoundSave.js`

Saves the value a bound Settings control has just written to its view (Building UI: a bound control's handler reads the new value from the view's state): the Saved tick beside the control on success; on failure the value goes back in the view (`revert`) and the row shows the error. The one save path of a bound Settings control; [SettingToggle](SettingToggle.md)`.handler` (a switch) saves through it.

## Methods

- `BoundSave.save({ write, revert, control, feedback, saved, failure })` -> resolves `true` when the value was kept. `write()` returns `{ success, error }` (or nothing) or throws; `saved(result)` runs after a success.

Used by [GeneralSettings](GeneralSettings.md), [LlmServerSettings](LlmServerSettings.md), [TerminalSettingsRows](TerminalSettingsRows.md) and [IdeInstallerList](IdeInstallerList.md).
