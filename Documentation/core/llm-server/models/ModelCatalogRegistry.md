# ModelCatalogRegistry

`core/llm-server/models/ModelCatalogRegistry.js`

Add-on models extensions contribute to the LLM Setup tab: downloadable entries,
usually bound to a runtime, that get a one-click "Download & set up" action.

## Methods

Extends [ContributionRegistry](../../shared/registry/ContributionRegistry.md)
(`register(entry, extensionId)`, `unregister`, `unregisterByExtension`,
`list`, `getById`, `extensions`).

- `ModelCatalogRegistry.shared` is the process-wide instance used by the
  add-on setup pipeline, the LLM IPC handlers and ExtensionManager.
- Validation: `entry.file.url` and `entry.file.filename` are required. Errors
  are prefixed `llmCatalog.registerModel:`.

Entry shape: `{ id, label, blurb?, licenseNote?, kind, requiresRuntime,
dir?, file: { url, filename, bytes?, sha256? }, contextLength?,
defaultContextSize?, sidecar?, filePattern? }`. `kind` is the models-scanner kind;
`requiresRuntime` is one runtime id or a list of ids that each run the model.
The setup pipeline installs the first of them when none is installed,
downloads the file, then writes a sidecar so the scanner can type it.
`filePattern` (a case-insensitive regular expression string) claims other
file names as the same model, so a file without a sidecar still gets the
entry's `requiresRuntime` ([AddonCatalogMatch](AddonCatalogMatch.md)). Entries are stored as given; no defaults are added.
