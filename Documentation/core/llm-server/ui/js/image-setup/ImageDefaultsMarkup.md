# ImageDefaultsMarkup

`core/llm-server/ui/js/image-setup/ImageDefaultsMarkup.js`

Markup for the Image Defaults card.

## Methods

- `ImageDefaultsMarkup.pill(enabled, state, port)` returns `{ text, className }` ("off", "ready · :port", "starting…", "error", "stopped").
- `ImageDefaultsMarkup.modelGroups(models)`: `{ gen, edit, video }`; a unified generate+edit model (`supportsEdit`) is in both gen and edit.
- `ImageDefaultsMarkup.html({ enabled, state, server, installedRuntimes, models, defaults, autoUnloadMs, ramPinStatus })`.
- `ImageDefaultsMarkup.optionsHtml(models, selectedId)` the options of one model select: one `<optgroup>` per family
  and line of the shared model tree ([ModelTreeOptions](../models/ModelTreeOptions.md) `FULL_NAMES`), each option the
  model's full one-line name ("Qwen-Image 2.1 Turbo · INT8"), since a closed select shows only the option.

## Globals

Reads `window.localStorage` through FoldMemory.
