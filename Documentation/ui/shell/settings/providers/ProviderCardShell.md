# ProviderCardShell

`ui/shell/settings/providers/ProviderCardShell.js`

The frame every provider card shares, and the template source of the cards. `template(body)` wraps a kind's fields in the `<details class="provider-card">` whose `open` follows the row's `open`, under `HEAD`, the compact row: chevron, `.provider-card-name`, `.provider-card-meta` (its own tooltip), `.provider-card-status` (`configured` while `ok`). A click on the row calls the view's `toggleCard` before the browser opens or folds it. [ManagedProviderCard](ManagedProviderCard.md), [PeerProviderCard](PeerProviderCard.md) and [EditableProviderCard](EditableProviderCard.md) build their templates with it.

`row(config, kind, { name, meta, status, ok }, open)` gives the fields the shell reads, `{ key, id, kind, open, name, meta, status, ok }`; `kind` picks the template ([ProviderList](ProviderList.md) draws with `res-use-by="kind"`). `modelOptions(models, labelOf)` turns a model list into select options. ProviderList decides which cards start open.

## Globals

None.
