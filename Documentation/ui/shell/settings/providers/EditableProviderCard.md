# EditableProviderCard

`ui/shell/settings/providers/EditableProviderCard.js`

The card of a user-added OpenAI-compatible or Anthropic provider. The type picks the template: `template({ endpointHint, keyLabel })` ([ProviderCardShell](ProviderCardShell.md)`.template` around endpoint with Fetch models, API key, model select, Save and Remove) is built once per type in `TYPE_FIELDS` (`TYPE_TEMPLATES`, registered as `providerCard:openai` and `providerCard:anthropic`: a local server hint and "API key (optional)", or the Anthropic endpoint and "API key") and once for any other type (`TEMPLATE`, the usual `providerCard`). `row(config, open)` (kind: the type) adds the endpoint, the API key, the model options and the Fetch state; the fields are bound two-way to the row. `fetchModels(row, config, ctx)` lists the endpoint's models (none picked), `save(row, config, ctx)` copies the fields into the config and saves, `remove(config, ctx)` asks first. `statusText`, `isConfigured`, `parts`.

## Globals

Reads `window.ipcBridge.invoke('core.llm.fetchModelsForEndpoint')`.
