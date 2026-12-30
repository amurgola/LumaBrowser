# EngineRows

`extensions/models-3d/ui/setup/EngineRows.js`

The rows of [EngineSetupTab](EngineSetupTab.md): one per engine build and one for the weights, as ResonantJs templates
and the data they read.

## Members

- `EngineRows.TEMPLATES`: `m3sRuntime` (Update and Remove, or Install), `m3sWeights` (Delete, Stop while it downloads,
  Download or Resume download, and the licence notice), `m3sNoRuntime` (no build for this computer). Each row is
  followed by its job's bar and label, or the error the job ended with.
- `EngineRows.state(status)`: `{ runtimes, weights, readyText }`, the tab's view variables.
- `EngineRows.working(status)`: whether the tab should keep asking: an install or a download is running, or a model is
  being made.

One button is the next step and is drawn as the primary one: the recommended build until an engine is installed, the
model after (`primary` on the row). Weights of which anything is on disk, if only part of the first file, offer Resume
download and Delete. A running job disables the buttons of its kind; a model being made disables all of them.

Only this tab draws the templates, so they are registered here and have no row in the
[template catalogue](../../../../ui/TemplateCatalogue.md).
