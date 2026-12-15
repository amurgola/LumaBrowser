# ModelsDirControls

`core/llm-server/ui/js/image-setup/ModelsDirControls.js`

The image models-folder controls, part of the Models card's view, mirroring the LLM "Models Directory" card: a path field that commits on change (Enter blurs), Browse, and "Use default" while a custom path is set. No Save button.

## Methods

- `ModelsDirControls.MARKUP`: the row (`#imgModelsPathInput` bound to `dirPath`, Browse `data-act="dir-browse"`, Use default `data-act="dir-reset"`, the `data-img-dir-status` line), drawn inside [ImageModelsCard](ImageModelsCard.md)'s markup.
- `ModelsDirControls.state(cfg)` its variables from the models-dir config.
- `new ModelsDirControls(getApi, getState, onSaved)`; `handlers()` the view handlers it adds; `save(dir)` shows Saving…, Saved. or the error.

## Globals

None.
