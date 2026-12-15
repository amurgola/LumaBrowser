# LlmExistingPane

`core/shell/ui/wizard/llm/LlmExistingPane.js` (ES module)

The Switcher's first LLM view: models already on the machine (up to 12), listed in the shared "already on this
machine" fold (open), before any download.

## Methods

- `new LlmExistingPane(wizard, step)`, `pane()`: a scanning callout, then the fold; scans once with
  `core.llmServer.scanExistingLibraries` (a failed scan is an empty result). "Download a model from the catalog
  instead" (or, with nothing found, "Pick a model to download") goes to the questions; Rescan scans again; a row runs
  `runner.runImport(found)`.

## Globals

Reads `window.ipcBridge.invoke`.
