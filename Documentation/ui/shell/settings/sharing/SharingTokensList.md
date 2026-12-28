# SharingTokensList

`ui/shell/settings/sharing/SharingTokensList.js`

Paired web clients with usage, last use, Revoke / Remove and Revoke all. The list sits in the `share-clients` fold group ([FoldGroups](../general/FoldGroups.md)); its summary line counts the clients.

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over the `#gsShareClients` fold body in `index.html`: the `tokens` list is drawn with the shared `settingsRecord` row of [SettingsListTemplates](../SettingsListTemplates.md) (label, usage and last-use metas, Revoke and Remove actions, a revoked client faded), with the `gs-list-empty` line while there are none. Revoke all is bound with `res-onclick="res.revokeAll"`. A refresh gives the list new rows by token id, so unchanged rows keep their elements.

## Methods

- `install()` binds the pane, `render(tokens)` shows a host config's tokens and sets the fold summary.
- `compact(n)`, `usageLine(u)`, `countText(tokens)` (static).
- `usageTitle(u)` (static): what the usage line says on hover. One line per model (`<model>: <usage>`) when the host keeps them (`u.models`, from the `models` [usage level](../../../../core/shared/auth/UsageLevel.md) up), else "Total consumed by this client".

## Globals

Reads `window.sharingAPI` (injected).
