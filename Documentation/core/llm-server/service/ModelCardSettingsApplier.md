# ModelCardSettingsApplier

`core/llm-server/service/ModelCardSettingsApplier.js`

After a model is downloaded from the Hub, fills the sampler settings its repo
recommends into that model's own settings, and does the same again on request
for a model whose repo is remembered.

`new ModelCardSettingsApplier({ modelSettings, hubRepos?, reader?, find? })`:
`hubRepos()` answers `{ model file stem: repo id }` (the service's
`getModelHubRepos`), `reader` is the [ModelCardReader](../models/ModelCardReader.md)
handed to `ModelCardSettings.find` (null reads cards plainly only).

- `apply({ repoId, filePath | modelRef })` resolves `{ found, applied, kept,
  source, sourceRepo, modelRef }`. Only fields the model has no value for are
  filled in (`ModelSettings.applySuggested`); nothing found is `{ found: false }`
  and the app's defaults stand. Best effort: errors are reported in the result,
  never thrown.
- `detect(modelRef)`: `apply` for a model already on disk, from the repo its
  download is remembered from; the result also carries that `repoId`. Throws
  `NO_REPO` for a model no repo is remembered for (one copied in by hand).
- `pending(modelRef)`: true for a downloaded model that no recommended
  settings were ever filled into (a remembered repo and no
  `ModelSettings.settingsSource`). The model picker offers "Detect settings"
  on those.

`ModelFileDownloader` calls `apply` once a GGUF from the Hub is down and sends
a `settings` model event when anything was applied.
[LlmServerIpcHandlers](../LlmServerIpcHandlers.md) builds the one instance the
downloader, [LocalModelOptions](../ipc/LocalModelOptions.md) (`pending`) and
the `modelSettings.detect` channel share.
