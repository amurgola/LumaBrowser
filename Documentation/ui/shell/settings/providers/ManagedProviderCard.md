# ManagedProviderCard

`ui/shell/settings/providers/ManagedProviderCard.js`

The card of the core-managed local LLM server. `TEMPLATE` is its `providerCard:managed` template ([ProviderCardShell](ProviderCardShell.md)`.template` around endpoint and Copy, the model select over installed models or a "not set" value with Copy, the runtime line). `row(config, open)` adds to the shell row the endpoint (or "not set"), `hasModels`, the model options (every installed chat model, or the one selected), the runtime id. `pickModel(config, model, ctx)` saves the pick through the provider list (main makes it the server's default model), logs it and draws the list again; `copy(row, valueProp)` copies the row's `endpoint` or `model` and flashes that Copy button's bound label (`<valueProp>CopyLabel`, `COPY` at rest) through [CopyButton](../CopyButton.md)`.flash`. `parts(config)` gives the row's name, meta and state word.

## Globals

None.
