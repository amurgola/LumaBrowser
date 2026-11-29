# ImageModelTuneStore

`core/image-server/service/ImageModelTuneStore.js`

The user's tuned settings per image model, keyed by model id and stored sparse: only the fields the user changed. It
is the chat side's [ModelOverrideStore](../../llm-server/service/ModelOverrideStore.md) under its own settings key,
with the image fields' rules ([ImageTuneFields](../models/ImageTuneFields.md)). Owned by
[ImageServerService](../ImageServerService.md) (`getModelTune`, `setModelTune`).

## Methods

- `new ImageModelTuneStore(settingsDb)`.
- `get(modelId)`, `set(modelId, overrides)`, `all()` inherited: `set` replaces the model's tune with the cleaned one
  and an emptied tune deletes the entry.
- `STORAGE_KEY` `core.imageServer.modelTune`.

Every model id is accepted (`_accepts`): image models have no profiles. `_clean` is `ImageTuneFields.clean`.
