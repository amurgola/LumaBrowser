# ImageModelTuneView

`core/image-server/ipc/ImageModelTuneView.js`

What the image Tune dialog ([ImageTunePanel](../../llm-server/ui/js/image-setup/ImageTunePanel.md)) shows for one
installed model and where its save goes. Served by [ImageIpcHandlers](../ImageIpcHandlers.md) as
`core.imageServer.getModelTune` and `core.imageServer.setModelTune`.

## Methods

- `new ImageModelTuneView({ imageServerService, scanner? })`.
- `view(modelId)` resolves `{ modelId, label, kind, defaults, overrides, options: { samplers, schedulers },
  fixedSchedule }`:
  - `defaults` what each blank field inherits: an image model's recipe over its family scaffold and distilled recipes
    ([ImageFamilyScaffold](../router/ImageFamilyScaffold.md) `merge` on the untuned record), a video model's own
    defaults, then the planners' fallbacks ([ImageRequestPlanner](../router/ImageRequestPlanner.md),
    [VideoRequestPlanner](../video/VideoRequestPlanner.md) `DEFAULTS`); `flowShift` only for video; launch fields
    `null` (Auto);
  - `overrides` the saved tune; `options` sd.cpp's sampler and scheduler names
    ([ImageTuneFields](../models/ImageTuneFields.md));
  - `fixedSchedule` when the model runs fixed sigmas or sigma nodes, so the dialog can say what another step count
    does;
  - `unavailable` the launch fields the model never honours (`vaeTiling` for a model with `vaeTiling: false`).
  Throws for a missing id or a model that is not installed.
- `save(modelId, overrides)` stores through `imageServerService.setModelTune` and resolves the fresh view.
