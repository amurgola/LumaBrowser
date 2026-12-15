# InstalledModelRow

`core/llm-server/ui/js/image-setup/InstalledModelRow.js`

`InstalledModelRow.view(model, defaults, downloading, int8Build?, pos?)` builds the mlRow data ([ModelRowParts](../models/ModelRowParts.md)) of an installed image model. With `pos` (its `ModelTree.flatten` place, [ImageModelsCard](ImageModelsCard.md) lists the installed models in the shared tree) the row carries the family and line heading it opens ([ModelTreeOptions](../models/ModelTreeOptions.md) `heads`) and is named by what tells it from its siblings (`ModelTree.rowName`: the variant, else the quant), with the quant chip when the quant is not the name and the full name as the first line of its details. Then: category pill ("generation + edit" for unified weights), default badges, file-update pills, NC and imported pills, the faster weights block in `dl` ([Int8WeightsBlock](Int8WeightsBlock.md) over `model.int8Weights`, with `int8Build` the live progress of a build this page started), and the actions Pin, Pin as edit default (unified only), Tune (the image Tune dialog, [ImageTunePanel](ImageTunePanel.md)), Update <file>, Move to <other categories> (never Edit for a unified model), LoRAs / speed, CivitAI page (only for a model whose manifest has a `https://civitai.com/` page, action `civitai-page` carrying `href`) and Remove. Everything is drawn as text. Also `InstalledModelRow.kindOf(m)`.

## Globals

None.

## LoRA trainable badge

An installed model that carries `loraTrainable` shows the badge built by
[CatalogModelRow](CatalogModelRow.md) `trainableTags`.

## Changes (2026-12-14, structured rows)

Row data instead of HTML blocks; the faster weights block comes from Int8WeightsBlock.
