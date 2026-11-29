# ImageTuneFields

`core/image-server/models/ImageTuneFields.js`

The settings a user may tune on one image model (the image Tune dialog,
[ImageTunePanel](../../llm-server/ui/js/image-setup/ImageTunePanel.md)) and how a sparse tune is cleaned. The image
twin of the chat side's [ModelOverrides](../../shared/llm/ModelOverrides.md).

## Fields

| Group | Fields | Where it acts |
| --- | --- | --- |
| `QUALITY_FIELDS` | `steps`, `cfgScale`, `sampler`, `scheduler`, `flowShift` (video) | Per request. The tuned value replaces what the caller asked for ([ImageTuneLayer](../router/ImageTuneLayer.md) `overRequest`) and wins over a distilled checkpoint's hardcoded recipe ([ImageFamilyScaffold](../router/ImageFamilyScaffold.md)). |
| `CONTENT_FIELDS` | `width`, `height`, `negativePrompt`, `promptPrefix` | Per request, as the model's default only: a request's own size or negative prompt wins. |
| `LAUNCH_FIELDS` | `vaeTiling`, `sageAttention` (`on` or `off`) | At launch ([VaeTilingPolicy](../service/VaeTilingPolicy.md), [SageAttentionPolicy](../service/SageAttentionPolicy.md)), so on the model's next load. |

`SAMPLERS` and `SCHEDULERS` are sd.cpp's names ([CivitaiSamplerMap](../civitai/CivitaiSamplerMap.md)), the only
values the runtime accepts.

## Methods

All static.

- `clean(raw)` keeps valid values of the known fields: numbers inside `RANGES` (steps, width and height rounded),
  sampler and scheduler names in lower case, text trimmed and capped (`MAX_TEXT`), a prompt prefix always ending in
  ", " so the prompt it leads stays a separate tag, launch switches `on` or `off`. Anything else is dropped.
- `pick(tune, fields)` the tune's values of the given fields.
- `FIELDS` every field.

## Why not more

Seed has no useful default (a fixed one would draw the same picture every time); LoRAs and the distilled speed preset
already have their own dialog (LoRAs / speed, [LoraModal](../../llm-server/ui/js/image-setup/LoraModal.md)); the
img2img strength is the chat model's per-edit choice; text encoder placement and INT8 weights are decided by the
launch from the card and the built copy.
