# ImageTunePanel

`core/llm-server/ui/js/image-setup/ImageTunePanel.js`

The Tune dialog for one installed image model, opened from the Tune button of its row in Setup
([InstalledModelRow](InstalledModelRow.md), routed by [ImageModelActions](ImageModelActions.md)) and from the sliders
button beside each media model select in the chat gear ([MediaModelChoice](../chat/composer/MediaModelChoice.md)).
Same look and rules as the chat Tune ([TuneDialog](../chat/composer/TuneDialog.md)): each row inherits the model's own
recipe, shown as "Inherit (value)", or is overridden and carries a dot. The view and the save come from
[ImageModelTuneView](../../../../image-server/ipc/ImageModelTuneView.md) through `image.getModelTune` and
`image.setModelTune`.

- Sampling (no heading): Steps, Guidance, Sampler and Scheduler (sd.cpp's names, from the host), Flow shift on a video
  model only. These win over what a chat, a mode or a paired computer asks for. On a model with a fixed schedule the
  Steps tooltip says another count samples on the runtime's schedule.
- Defaults ("a request's own value wins"): Width, Height, Prompt prefix, Negative prompt.
- When this model loads ("applies on its next load"): VAE tiling and SageAttention, On or Off over Auto. A switch
  the model never honours (`view.unavailable`: VAE tiling on a model whose VAE tiles itself, RD Flow, MiniMax-H3-Image)
  has no row.

There is no Save as profile: image profiles were not built (see the Why in
[ImageTuneFields](../../../../image-server/models/ImageTuneFields.md) and the feature notes).

## Methods

- `new ImageTunePanel({ imageApi, root, onSaved? })`.
- `static available(imageApi)` whether the host can read and save a tune (the web client cannot).
- `open(modelId, { highlight? })` resolves `true` once the dialog is up, `false` when the view cannot be read. The
  dialog is TuneDialog's card (`_showCard`), described by `_cardSpec()`: the three sections above as FieldForm `tune`
  rows.
- `static valueText(field, value)` the words inside "Inherit (...)": Auto for a launch switch, "runtime default" for
  no scheduler, "none" for empty text.
