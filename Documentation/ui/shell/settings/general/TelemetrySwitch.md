# TelemetrySwitch

`ui/shell/settings/general/TelemetrySwitch.js`

The Privacy check-in switch over `core.telemetry` (on = allowed, so it saves the inverse opt-out); a development build locks it off.

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over the row `#gsTelemetryRow` in `index.html`, mounted by the constructor: `allowed` (two-way on the box, saved through [SettingToggle](SettingToggle.md) `handler`), `locked` (disabled) and `help` (the help line).

## Methods

- `install()`, `load()`, `apply(status)`.

## Globals

Reads `window.electronAPI.getTelemetryStatus`, `setTelemetryOptOut`.
