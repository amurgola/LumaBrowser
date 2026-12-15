# ApiSecurityPanel

`ui/shell/settings/security/ApiSecurityPanel.js`

API Security: network mode, IP whitelist (with an inline error line) and the require-key switch; reloads on open and masks keys on close.

One [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `#gsSecApiSecurity` in `index.html`, joined by [ApiKeysList](ApiKeysList.md)'s templates, state and handlers. The radios are bound to `modeChoice` and the switch to `requireKeyChoice`; `networkMode` and `requireApiKey` hold what main saved and drive what is shown (the Any warning, the whitelist and keys blocks, by `res-display`), so a refused change goes back. The whitelist is a `whitelistRow` list (`whitelistRow(ip, index)`: the address in a `code`, then a Delete `SettingsListTemplates.action` entry with id `REMOVE_ADDRESS` and the index as target, drawn with `settingsAction`) inside `#gsApiSecWhitelist` (`res-container`), with the `gs-list-empty` line. The view registers `SettingsListTemplates.TEMPLATES`; its one `action` handler removes an address or passes a key row's entry to `ApiKeysList.act`; its input is bound to `whitelistDraft` (Enter adds), the error line `#gsApiSecWhitelistError` to `whitelistError`.

## Methods

- `install()`, `load()`, `state` (the saved config).
- `ApiSecurityPanel.normalise(cfg)`, `ApiSecurityPanel.whitelistRow(ip, index)`.

## Globals

Reads `window.electronAPI.apiSecurity`.
