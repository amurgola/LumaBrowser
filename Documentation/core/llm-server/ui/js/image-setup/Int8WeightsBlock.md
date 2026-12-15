# Int8WeightsBlock

`core/llm-server/ui/js/image-setup/Int8WeightsBlock.js`

The faster weights block of an installed image model row (its `dl`, inside the expanded details), built by
[InstalledModelRow](InstalledModelRow.md) from the models view's `int8Weights`
([Int8WeightsBuilder](../../../../image-server/ipc/Int8WeightsBuilder.md) `describe`), as row data
([ModelRowParts](../models/ModelRowParts.md)).

## Methods

- `Int8WeightsBlock.blocks(id, int8, building)`: none or one block of parts, in order of precedence:
  - building (the live `building` progress, else the view's `int8.building`): "Building faster weights", the
    progress bar, "N% · done of total" ("starting…" before the first tick) and a Stop action (`int8-cancel`);
  - present: the quiet line "Faster weights (INT8) in use · <size>" (title: used when the image runtime is a CUDA
    build) and a Remove action (`int8-remove`);
  - buildable: a "Build faster weights" action (`int8-build`) and the caption;
  - otherwise none, so a model without a recipe shows nothing.
- `Int8WeightsBlock.caption(estimatedBytes)` "INT8 copy of the weights, about 1.6 times faster on NVIDIA cards,
  <size> more disk", without the size note when the source size is unknown.
- Statics: `CAPTION`, `ACTS`.

Actions carry the model id as `target`; [ImageModelActions](ImageModelActions.md) routes them. Sizes use
`ByteFormatter` (binary units, so Anima's 2.34 GB copy reads "2.2 GB").

## Globals

None.

## Changes (2026-12-14, structured rows)

Replaces `Int8WeightsMarkup` (an HTML string for the row's `dlHtml`).
