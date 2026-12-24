# ImageModelsCard

`core/llm-server/ui/js/image-setup/ImageModelsCard.js`

The Image Models card, one view: two remembered folds holding two STABLE [ModelList](../models/ModelList.md) mounts (`mlImgInstalled` with the image library scan, `mlImgCatalog` with the quant pickers), which draw their rows through the card view's own instance (`resonant`, with `ResonantTemplates.TEMPLATES` registered), plus the chrome as view variables: the download error notice, the [models-folder controls](ModelsDirControls.md), the empty note, the fold chips, "Browse CivitAI", "+ Import custom model" and the fine-tune hint. The head badge goes through [CardHead](../setup-ui/CardHead.md). The mlRow rows are data built by [InstalledModelRow](InstalledModelRow.md) and [CatalogModelRow](CatalogModelRow.md), drawn by each list's own view.

## Methods

- `paint()` (also reports to the Image tab's [system status line](../setup-ui/system/SystemStatusStrip.md): downloading, a failed download, no models, else the count and folder); `onModelEvent(evt)` (start: full repaint; file-start and download: one-row patch; recipe: stores a CivitAI import's derivation stage on the active download and patches the row; done, canceled, error: refresh models and defaults; `int8-start`, `int8-progress`, `int8-end`: `onInt8Event`);
  `onInt8Event(type, payload)` keeps `store.int8Builds[id]` (dropped on `int8-end`) and patches only that installed row's `dl` ([Int8WeightsBlock](Int8WeightsBlock.md)); the action's own refresh repaints the row once the build settles; `patchDownloadRow()`; `paintInstalledMeta()` (count plus the model per job); `paintCatalogMeta()` (count left plus "downloading N%"); `onQuantChange(row, quant)` (patches the row's size so the open dropdown stays open); `settled()`.
- `focus(modelId)` resolves whether it found the installed row. It patches the row `expanded`, opens the installed fold and any fold above the row ([PaletteDeepLinks](../chat/PaletteDeepLinks.md)`.openFolds`), and outlines it the way the search palette does (`highlight`). The list paints an expanded row a little after the patch, so the row is looked for over up to `ROW_WAITS` waits of `ROW_WAIT_MS` (20 of 25 ms). Seen live: a model installed from Browse CivitAI was not found at once. `reveal()` scrolls the card itself into view. `ImageModelsCard.rowOf(body, modelId)` finds a row through its Tune button.
- `ImageModelsCard.newDownload(payload)`, `applyProgress(dl, type, payload)`, `jobsByModel(installed, defaults)`, `INT8_EVENTS`.
- Both lists are in the shared model tree's order (`ImageModelsCard.treeOrder(models)`, [ModelTree](../models/ModelTree.md)
  over the `grouping` the main process attaches): family and line headings, the base model of a family first.
- Installed models are hidden from the catalogue; the first run (nothing installed, no stored fold) opens it.
- A failed download, move or update is the shared `notice` template (`.luma-notice.bad.img-error`) above the
  folder row; its close icon (`dismissNotice`) clears the error.

The catalogue chrome carries two buttons: "Browse CivitAI" ([CivitaiModal](CivitaiModal.md)) and "+ Import custom model" ([ImportModelModal](ImportModelModal.md)), both disabled while a download runs.

## Globals

Reads `window.localStorage` (`luma.setup.fold.image.modelCatalogue`).

## Changes (2026-12-14, structured rows)

Rows are data (no `res-html`): patches write `dl` blocks, and the lists no longer draw through the card's Resonant instance.

## Changes (2026-12-24)

The "Browse CivitAI" button left the Catalogue fold. It is the search icon in the card's head now
(`[data-open-image-search]` in `llm-tab.html`), beside the title like the LLM Models card's.
