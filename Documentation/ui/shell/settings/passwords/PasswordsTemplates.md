# PasswordsTemplates

`ui/shell/settings/passwords/PasswordsTemplates.js`

The table rows of Settings > Passwords & autofill as ResonantJs templates: the one vault row of saved logins, addresses and API keys and tokens, and the plainer rows of the never-saved sites and the assistant's audit, built beside [SettingsListTemplates](../SettingsListTemplates.md). See [Building UI](../../../BuildingUi.md). Register `PasswordsTemplates.TEMPLATES` (which includes the SettingsListTemplates ones) in a vault view's `templates`.

| Name | Entry | Drawn as |
|---|---|---|
| `vaultRow` | `{ key, site, siteTitle, tags, user, userCode, hasSecret, secret, actions }` | `.gs-ide-row.gs-vault-row`: the name cell with its tags, the user cell (`userCode` as `<code>` when set), the secret cell (left out when `hasSecret` is false), `.gs-vault-acts` holding `settingsTableAction` buttons |
| `vaultTag` | `{ label, title }` | `.gs-vault-ai` ("Assistant", "2FA") |
| `neverRow` | `{ key, origin }` | `.gs-ide-row`: the site in a growing name cell and a Remove button (`SettingsListTemplates.button`, `gs-action-btn`, handler `removeNever` gets the row) |
| `auditRow` | `{ key, when, what, callerText, ok, outcome, reason }` | `.gs-ide-row`: when, what with the caller, and Filled (`.gs-ide-state.on`) or Refused with the reason as its tooltip |

The never-saved and audit rows were never `gs-vault-row`s (that class gives the 200 px site and 150 px secret columns), so they keep their own cells to keep their look.

Every list draws its rows inside its box (`<div class="gs-ide-list" res="logins" res-use="vaultRow" res-container>`), so the box holds only rows and `.gs-ide-row:first-child { border-top: 0 }` still matches the first one; its empty line is a sibling with `res-display`.

## Methods (static)

- `row({ id, site, siteTitle, tags, user, userCode, hasSecret, secret, actions })`: a `vaultRow` with every property present.
- `tag(label, title)`, `secretText(revealed)` (the `MASK` or the value), `revealAction(id, revealed)` (Show or Hide), `deleteAction(id, armed)` (Delete or Confirm).
