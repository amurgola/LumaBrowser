# LlmModelsView

`core/llm-server/ipc/LlmModelsView.js`

The LLM Setup models view.

## Methods

- `new LlmModelsView({ llmServerService, scanner?, freeSpace?, remover? })` (defaults
  `LlmModelsScanner.shared`, `ModelsDirStorage.freeSpace`, an
  [InstalledLlmModelRemover](InstalledLlmModelRemover.md) over the service).
- `view()` resolves `{ config, scan, descriptors }` for the configured folder. Every model of the scan also
  carries `servedBy`, the framework and build that would run it ([ModelServing](../runtimes/ModelServing.md)),
  worked out from the runtimes view, the diagnostics and the stored choices.
- `setModelsDir(dir)` saves the folder (blank resets it) and returns the same view.
- `scan(dir)` a decorated scan of `dir`.
- `decorate(scan)` sets `nameKey`, `displayName` (the service's resolver) and
  `drafterOffer` ([DrafterCatalog.offerFor](../models/DrafterCatalog.md), null when
  no drafter is published for the model) on every model, and `grouping`
  ([ModelGrouping.attach](../models/ModelGrouping.md), stored renames from
  `getModelDisplayNames` as variants), and `hubRepo` (the Hugging Face repo it was downloaded from,
  [ModelHubRepos](../service/ModelHubRepos.md), or null); an unavailable scan is returned as is. Also `tuneRef`
  (the `local::<stem>` ref the Tune dialog opens the model by; null for a role outside `TUNABLE_ROLES`, such as a
  drafter, and for a lone companion file), `profiles` (the tuned versions saved on it, `[{ id, name, ref, overrides }]`,
  from `modelSettings.listProfiles()`), `ownSettings` (what the model itself is set to: its own overrides from
  `modelSettings.ownOverrides(tuneRef)`, with `settingsSource` when some were filled in from its model card; null
  without a `tuneRef`) and `deletes` (what deleting it removes, `[{ name, sizeBytes, part }]`, from
  `InstalledLlmModelRemover.targets`).
- `deleteModel(key)`: deletes the model `key` names in a fresh scan (its `nameKey`) through the remover and resolves
  `{ removed, freedBytes, profiles, config, scan, descriptors }` with the fresh view. Throws for a key the scan does
  not have, so a renderer can only delete what the models folder lists and never names a path.
- `setDrafter({ key, choice })`: saves one model's drafter choice (`'auto'`, `'off'`,
  `'mtp'` (refused on a model without an MTP head) or `{ path }`) and resolves `{ success: true, config, scan, descriptors }`. Refused
  (`{ success: false, error }`) unless the key names a plain GGUF model of a fresh scan
  and a path is a drafter of that same scan, so a renderer can only point a model at a
  drafter file inside the models folder.
- `storageInfo()` resolves `{ config, freeBytes, totalBytes }`.
- `LlmModelsView.nameKeyOf(model)` the weights file stem (`ModelName.key`), or the
  scan name for a weights-less entry.
- `LlmModelsView.descriptors(scan)` `ModelDescriptor.toLlmDescriptor` per model.

## Why

The Setup list and Defaults dropdown must show the same name the chat picker
does; `nameKey` is the stable key the rename UI writes back. A weights-less
entry's name is already extensionless, so a dotted stem (`...-v0.2`) is not cut.
