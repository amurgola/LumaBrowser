# ImageModelGrouping

`core/image-server/models/ImageModelGrouping.js`

The one place an image model (installed or in the catalogue) is placed in the model tree every image list and picker
renders: the Setup installed and catalogue lists ([InstalledModelRow](../../llm-server/ui/js/image-setup/InstalledModelRow.md),
[CatalogModelRow](../../llm-server/ui/js/image-setup/CatalogModelRow.md)), the three Defaults selects
([ImageDefaultsMarkup](../../llm-server/ui/js/image-setup/ImageDefaultsMarkup.md)), the chat gear's media model rows
([MediaModelChoice](../../llm-server/ui/js/chat/composer/MediaModelChoice.md)), mode setup forms
([SelectField](../../llm-server/ui/js/chat-ext/fields/SelectField.md)) and the providers Defaults picker
([ImageDefaultRows](../../../ui/shell/settings/providers/ImageDefaultRows.md)). It returns the same fields as the LLM
side's [ModelGrouping](../../llm-server/models/ModelGrouping.md), so the renderer's
[ModelTree](../../llm-server/ui/js/models/ModelTree.md) builds and orders both kinds of list alike.

The main process attaches the result as `grouping` on every feed that lists image models:
[ImageModelsView](../ipc/ImageModelsView.md) (`view` and `catalogView`), [InstalledImageModels](../service/InstalledImageModels.md)
(the sharing host manifest rows) and through it [ImageServerConfigs](../ipc/ImageServerConfigs.md).

## Methods

All static.

- `of(model, { customName, withQuant })` returns `{ family, line, sizeB, variant, quant, quantBits, label }`:
  - `family` the heading of the record's catalogue family id (`FAMILIES`: `qwen-image-2` is "Qwen-Image 2.1",
    `chroma` "Chroma1", `sdxl` "SDXL", `flux2` "FLUX.2"); an unknown id becomes a heading of its words; `null`
    without a family (a bare folder with no manifest);
  - `line` the family's fixed line (`qwen-image-edit` is Qwen-Image's "Edit", `minimax-h3` MiniMax-H3's "Video"),
    else the name's first line word (`LINE_WORDS`: Turbo, Flash, HD, Schnell, Klein, T2V, I2V, Pony), else a CivitAI
    base that is a line of its family (`BASE_LINES`, from `manifest.civitai.baseModel` or `manifest.promptStyle`),
    followed by the name's first size ("Klein 9B");
  - `sizeB` that size in billions, for ordering lines largest first;
  - `variant` the rest of the name once the family words are gone, separators kept ("WAI-ANI-PONYXL v14.0"), a
    parenthesised note kept only beside other words ("AniSora V3.2 (anime)"), the user's rename whole when there is
    one. A leftover that is only a number, version or release tag ("64", "2509", "2.2", "1.0 (base)", "dev",
    `BARE_NAME_PART`) is part of the name, so the variant is the whole name ("RD Flow 64 (pixel art)"); a catalogue
    row with nothing else to tell it apart (no variant, no quant) also keeps its whole name;
  - `quant` of the diffusion weights from their file name (`Q8_0`, `Q4_K_M`, `INT8` for the convrot weights, `FP16`),
    `null` when the name gives none or `withQuant` is false (a catalogue row, whose quant is picked at download);
  - `quantBits` for ordering (INT8 counts 8);
  - `label` the full one-line name for pills, tooltips and closed selects ("Qwen-Image 2.1 Turbo · INT8").
- `attach(models, overrides, opts)` sets `grouping` on every model; `overrides` is the display-name map keyed by model
  id ([ImageModelDisplayNames](../service/ImageModelDisplayNames.md)), whose renames become variants.
- `quantOf(model)`, `quantBits(quant)`.

The name is the record's `label` (manifest or catalogue), then its display name, then its id. Names split on dashes
and spaces only: dots belong to versions (FLUX.2, 2.1) and underscores to names.

## The tree on the development PC (2026-11-28)

| Family | Line | Rows |
| --- | --- | --- |
| Anima | | Anima (non-commercial), MiaoMiao Harem 2.9B_BETA1.1, Vixon's Fantasy Mix |
| Chroma1 | Flash | Q8_0 |
| MiniMax-H3 | Image | INT8 |
| MiniMax-H3 | Video | Q4_K_M |
| Qwen-Image 2.1 | | Q8_0 |
| Qwen-Image 2.1 | Turbo | INT8 |
| RD Flow | | RD Flow 64 (pixel art) |
| SDXL | Pony | WAI-ANI-PONYXL v14.0 |

## The catalogue tree (2026-11-28, the Setup catalogue's rows)

| Heading | Rows |
| --- | --- |
| Chroma1 · Flash | Chroma1-Flash |
| Chroma1 · HD | Chroma1-HD |
| FLUX.1 · Kontext | FLUX.1 Kontext dev |
| FLUX.1 · Schnell | FLUX.1 Schnell |
| FLUX.2 · Klein 9B | FLUX.2 klein 9B |
| FLUX.2 · Klein 4B | FLUX.2 klein 4B |
| FLUX.3 · Klein | FLUX.3 Image Klein |
| Krea 2 · Turbo | Krea 2 Turbo |
| LTX-Video · 2B | LTX-Video 2B |
| MiniMax-H3 · Image | MiniMax-H3-Image |
| MiniMax-H3 · Video | MiniMax-H3 (video + audio) |
| MOSS-Image | MOSS-Image |
| Qwen-Image · Edit | Qwen-Image-Edit 2509, Qwen-Image-Edit 2511 |
| Qwen-Image 2.1 | Qwen-Image 2.1 |
| Qwen-Image 2.1 · Turbo | Qwen-Image 2.1 Turbo |
| RD Flow | RD Flow 64 (pixel art) |
| SD 1.5 | Stable Diffusion 1.5 |
| SDXL | Pixel Art Diffusion XL: Sprite Shaper, Stable Diffusion XL 1.0 (base) |
| Wan · I2V A14B | Wan 2.2 I2V A14B |
| Wan · T2V A14B | Wan 2.2 T2V A14B |
| Wan · I2V | AniSora V3.2 (anime) |
| Z-Image · Turbo | Z-Image Turbo |

`node tmp/img-grouping-probe.js` (git-ignored) prints both trees from the real scanner and catalogue.

## Globals

None.
