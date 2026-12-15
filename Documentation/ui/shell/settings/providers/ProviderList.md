# ProviderList

`ui/shell/settings/providers/ProviderList.js`

Settings > AI & Providers. `render()` reads main's state, gives the [DefaultProviderControl](DefaultProviderControl.md) its values, and sets the `providers` list of a ResonantView made without markup over the `#gsSecProviders` section of `index.html`, where `#providerList` carries `res="providers" res-use="providerCard" res-use-by="kind" res-empty="noProviders" res-container`. `TEMPLATES` maps each kind to its card's template (`providerCard:managed`, `:peer`, `:openai`, `:anthropic`; a user-added provider of another type takes the usual `providerCard`), all sharing the [ProviderCardShell](ProviderCardShell.md) row, and the plain empty line. The view is mounted on `install()` (or the first `render()`) after the [AddProviderForm](AddProviderForm.md) view inside the section, so the outer view leaves the form's bindings to it. Cards are keyed by provider id, so a refresh keeps each card's element, focus and open state; one that needs setting up starts open and the ones the user opened stay open (`_open`, updated by `toggleCard`). The view's handlers look the config up by the row's id and call the card classes. Also `install()`, `save()`, `add(config)`, `remove(id)`, `needsSetup(config)`, `pingChatPanel()`.

## Globals

Reads `window.ipcBridge`, `window.electronAPI.getLlmProviderConfig`, `window.sharingAPI.listPeers`, `window.imageServersAPI.getServerConfigs`, `window.lumaAiChatPanel`.
