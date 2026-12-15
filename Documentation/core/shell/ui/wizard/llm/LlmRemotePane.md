# LlmRemotePane

`core/shell/ui/wizard/llm/LlmRemotePane.js` (ES module)

The remote provider form: endpoint, API key, and a model list fetched from the provider. A section of the LLM step's
panel (`remote` in [SetupWizardTemplates](../SetupWizardTemplates.md)); every edit reaches the wizard's state as it is
typed, so Continue follows the typing.

## Methods

- `new LlmRemotePane(wizard, step)`, `section()`. Fetch models ("Fetching…" while busy) calls
  `ipcBridge.fetchModelsForEndpoint(type, endpoint, apiKey || null)`; the first model becomes the default and the
  status reads "Loaded N models."; no endpoint reads "Enter an endpoint first.".

## Globals

Reads `window.ipcBridge.fetchModelsForEndpoint`.
