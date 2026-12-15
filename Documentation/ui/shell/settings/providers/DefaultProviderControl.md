# DefaultProviderControl

`ui/shell/settings/providers/DefaultProviderControl.js`

The Defaults control: a ResonantView drawn into `#providerDefaults` on the first `render(host, { configs, activeKey, imageCfg })` and given new values after. The Default LLM select is bound to `activeKey` with its options from [DefaultProviderOptions](DefaultProviderOptions.md) behind the static None option, and the "Now:" words to `activeLabel`; the image roles are a `roles` list drawn from `ImageDefaultRows.TEMPLATE` (registered as `imageRole`). A pick saves at once: the default provider (saved tick on the select), the active image server (then the whole list is drawn again), a shared server's model (empty is Host default) or a local slot's model.

## Globals

Reads `window.electronAPI.saveLlmProviderConfig`, `window.imageServersAPI`.
