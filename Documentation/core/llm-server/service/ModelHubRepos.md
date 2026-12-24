# ModelHubRepos

`core/llm-server/service/ModelHubRepos.js`

Remembers which Hugging Face repo each downloaded model came from (by file stem), so an installed model's row in the Models directory can link back to its page. Extends [ModelTextOverrides](../../database/ModelTextOverrides.md); stored under the settings key `core.llmServer.modelHubRepos`.

Written by [ModelFileDownloader](../ipc/ModelFileDownloader.md) after a successful download (the modal and the page offer both go through it), read by [LlmModelsView](../ipc/LlmModelsView.md), which sets `hubRepo` on each model row. Reached through [LLMServerService](../LLMServerService.md) `getModelHubRepos()` and `setModelHubRepo(key, repoId)`.

## Why

The file on disk does not say where it came from, and a model renamed or moved by hand keeps its stem. A model added by hand has no entry and so no link.
