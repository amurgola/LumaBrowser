# SettingsJumpButton

`ui/shell/settings/SettingsJumpButton.js`

The "Jump to a setting" button at the top of the Settings sidebar (`#settingsJumpBtn`): opens the search palette, so any setting is one search away instead of a hunt through the tabs. It shows the Shift Shift keycaps while that shortcut is on: the hint is read when Settings opens and follows the "Search with Shift Shift" switch (`#gsPaletteShift`) live. The button stays hidden when there is no palette to open. It is the Settings twin of the LLM tab's [SetupJumpButton](../../../core/llm-server/ui/js/setup-ui/nav/SetupJumpButton.md), installed by [ShellPalette](../palette/ShellPalette.md).

A [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over the button `#settingsJumpBtn` in `index.html` itself (its own `res-attr` and click are bound): `available` (the button's `hidden`) and `shortcutOn` (the keycaps' `hidden`); the click is `res-onclick="res.open"`. The Shift Shift switch belongs to ShellPalette, so its change event is heard and its new state read from the event.

## Methods

- `new SettingsJumpButton({ openPalette, isShortcutOn?, doc? })`: `openPalette()` toggles the palette; `isShortcutOn()` resolves whether double Shift is enabled.
- `install()` returns false when the button or the opener is missing.

## Globals

None.
