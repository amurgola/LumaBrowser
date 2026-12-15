# CliShimSwitch

`ui/shell/settings/general/CliShimSwitch.js`

The `luma` terminal launcher switch (installed state, help line, disabled while installing).

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over the row `#gsCliShimRow` in `index.html`, mounted by the constructor: `installed` (two-way on the box, saved through [SettingToggle](SettingToggle.md) `handler`), `locked` (disabled while installing or when unavailable) and `helpText`. While `helpText` is empty the row's own help markup shows; otherwise the help line is that text.

## Methods

- `install()`, `load()`.
- `CliShimSwitch.installedMessage(r)`.

## Globals

Reads `window.ipcBridge.invoke('core.settings.cliShim.*')`.
