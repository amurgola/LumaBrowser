# ImageDefaultsMarkup

`core/llm-server/ui/js/image-setup/ImageDefaultsMarkup.js`

Template and variables of the Image Defaults card ([ImageDefaultsCard](ImageDefaultsCard.md)).

## Members

- `MARKUP`: the enable switch (`#imgEnabled`), the runtime select (`#imgRuntimeSel`), the generation, edit and video model selects (`#imgModelSel`, `#imgEditModelSel`, `#imgVideoModelSel`, disabled with fewer than two options), the "More settings" fold with its chips, the RAM pin row (`#imgRamPin`, its caption `#imgRamPinHint`, shown where pinning is supported), auto-unload (`#imgAutoUnload`), Stop or Start server (`#imgStopBtn`, `#imgStartBtn`), the error and the start hint. `TEMPLATES`: `foldChip`.
- `ImageDefaultsMarkup.state(view)` the card's variables from `{ enabled, state, server, installedRuntimes, models, defaults, autoUnloadMs, ramPinStatus }`.
- `pill(enabled, state, port)` returns `{ text, tone }` ("off", "ready · :port", "starting…", "error", "stopped").
- `modelGroups(models)`: `{ gen, edit, video }`; a unified generate+edit model (`supportsEdit`) is in both gen and edit. Also read by [MediaModelChoice](../chat/composer/MediaModelChoice.md).
- `modelOptions(models, emptyChoice)` the `res-options` entries of one model select: a blank first entry (`emptyChoice`, or "Download one first" with no models), then one group per family and line of the shared model tree ([ModelTreeOptions](../models/ModelTreeOptions.md) `FULL_NAMES`), each option the model's full one-line name ("Qwen-Image 2.1 Turbo · INT8"), since a closed select shows only the option. `runtimeOptions(runtimes)` the runtime select's.

## Globals

None.

## Changes (2026-12-28, RAM pin fix button)

The RAM pin row has a small button after its label (`#imgRamPinFix`), drawn while the view's `ramPinFixLabel` has words, with `ramPinFixTitle` as its tooltip; a click calls the `fixRamPin` handler.
