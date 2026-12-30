# renderer

`extensions/moonlight/renderer.js`

The module entry of the Moonlight add-on's renderer (main browser window). It builds one
[MoonlightSettingsTab](ui/settings/MoonlightSettingsTab.md) and registers `window.__ext_moonlight` (`activate`,
`deactivate`), the shell's contract for an extension's renderer.

## Globals

Writes `window.__ext_moonlight`.
