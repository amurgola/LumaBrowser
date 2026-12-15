# ApiKeysList

`ui/shell/settings/security/ApiKeysList.js`

The API key list: rename, Reveal/Copy fetched on demand, Refresh, Delete, and the one-time reveal panel; a revealed value lives only in its row and is masked again on close (`maskAll`) and when Settings opens (`hideReveal`).

It is not a view of its own: its host would sit inside the API Security pane, so it adds `TEMPLATES` (`apiKeyRow`, `noApiKeys`), `STATE` (`apiKeys`, `keyLabel`, `revealValue`, `revealCopyLabel`) and `handlers()` to the one [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) of [ApiSecurityPanel](ApiSecurityPanel.md), and works on that view after `attach(view)`. Rows are keyed by key id (`row(k)`: label bound to the input, `masked`, `valueText`, `revealed`, `actions`, `error`). The row template is its own (label box and date, then the masked `code`, then the inline error line) built from the shared pieces of [SettingsListTemplates](../SettingsListTemplates.md): its Reveal / Copy / Refresh / Delete buttons are an `actions` list of `SettingsListTemplates.action` entries (ids `REVEAL`, `COPY`, `REFRESH`, `DELETE`, target the key id) drawn with `settingsAction`, and the empty line is `SettingsListTemplates.empty`. The view's shared `action` handler hands those entries to `act(entry)`; Reveal and Hide rewrite the entry's label. Both Copy buttons go through `CopyButton.flash` (a row's says Copied, the reveal panel's Copied!); a row's failed copy shows `Could not copy the key` on its error line.

## Methods

- `attach(view)`, `handlers()`, `act(entry)` (runs a key row's button), `render(keys)`, `maskAll()`, `hideReveal()`.
- `ApiKeysList.masked(k)`, `ApiKeysList.row(k)` (static).

## Globals

Reads `window.ipcBridge.invoke('core.settings.apiSecurity.revealKey')`; copies through `CopyButton` (Clipboard).
