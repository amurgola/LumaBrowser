# InstalledModelRow

`core/llm-server/ui/js/image-setup/InstalledModelRow.js`

`InstalledModelRow.view(model, defaults, downloading, int8Build?, pos?)` builds the mlRow view of an installed image model. With `pos` (its `ModelTree.flatten` place, [ImageModelsCard](ImageModelsCard.md) lists the installed models in the shared tree) the row carries the family and line heading it opens ([ModelTreeOptions](../models/ModelTreeOptions.md) `headHtml`) and is named by what tells it from its siblings (`ModelTree.rowName`: the variant, else the quant), with the quant chip when the quant is not the name and the full name as the first line of its details. Then: category pill ("generation + edit" for unified weights), default badges, file-update pills, NC and imported pills, the faster weights block in `dlHtml` ([Int8WeightsMarkup](Int8WeightsMarkup.md) over `model.int8Weights`, with `int8Build` the live progress of a build this page started), and the actions Pin, Pin as edit default (unified only), Tune (the image Tune dialog, [ImageTunePanel](ImageTunePanel.md)), Update <file>, Move to <other categories> (never Edit for a unified model), LoRAs / speed, CivitAI page (only for a model whose manifest has a `https://civitai.com/` page, `data-ml-act="civitai-page"`) and Remove. All interpolated values are escaped.

## Globals

None.

## LoRA trainable badge

An installed model that carries `loraTrainable` shows the badge built by
[CatalogModelRow](CatalogModelRow.md) `trainablePill`.
