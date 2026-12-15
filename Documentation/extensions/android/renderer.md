# renderer

`extensions/android/renderer.js`

The module entry of the Android add-on's renderer (main browser window). An add-on renderer with `import` lines loads
as an ES module even when the add-on is distributable or installed by the user (the installed copy gets the import
map that sends `../../../core/...` to the app). It builds one
[AndroidSettingsTab](ui/settings/AndroidSettingsTab.md) and registers `window.__ext_android` (`activate`,
`deactivate`), the shell's contract.

## Globals

Writes `window.__ext_android`.
