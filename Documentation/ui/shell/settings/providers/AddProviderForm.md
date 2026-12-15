# AddProviderForm

`ui/shell/settings/providers/AddProviderForm.js`

The Add provider form: a ResonantView made without markup over `#addProviderArea` in `index.html` (the Add provider row and the form), its fields, the type radios, the shown parts and the button words bound to the `form` object; the found hosts are its nested `discovered` list (`PeerDiscovery.TEMPLATE`, registered as `discoveredPeer`), fed by [PeerDiscovery](PeerDiscovery.md). Opening picks OpenAI-compatible; Anthropic fills its endpoint; "Another LumaBrowser" swaps the fields for pairing and starts discovery. The view is mounted before [ProviderList](ProviderList.md)'s section view around it, which then leaves the form's bindings alone (`install()` mounts once). Adding or pairing folds the form with every field empty and draws the provider list again. `newConfig(type, name, endpoint, apiKey)` makes a config with a unique id.

## Globals

Reads `window.sharingAPI.pair`.
