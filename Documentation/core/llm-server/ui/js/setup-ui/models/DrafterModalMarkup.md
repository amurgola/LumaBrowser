# DrafterModalMarkup

`core/llm-server/ui/js/setup-ui/models/DrafterModalMarkup.js`

Markup for [DrafterModal](DrafterModal.md), drawn with the image LoRA modal's classes
([LoraModalMarkup](../../image-setup/LoraModalMarkup.md)) so both dialogs read as one
control.

## Methods

- `MARKUP`: the dialog: intro, the catalog slot (`curated`, template `drafterCurated`), the
  `#drafterSel` picker (`res="choice" res-options="options"`), notes, and the Cancel and Save
  footer with the error line. `TEMPLATES`: `drafterCurated`.
- `curated(offer)`: the catalog drafter as a list of none or one `{ key, text, blurb,
  buttonLabel, title, disabled }`: `In library` when installed, `Needs llama.cpp` when no
  runtime can run it, else an enabled `Download` (`data-act="dl-drafter"`).
- `options(model, library)`: `{ value, label }` entries: `Automatic: <autoText>`, `Built-in
  MTP head (no drafter file)` when the weights carry one, `None: no speculative decoding`,
  then every library drafter. Values are `AUTO`, `MTP`, `OFF` or the file path.
- `selectedValue(model)`: the value of the model's current choice.
- `autoText(model)`: the folder's drafter, else `built-in MTP head`, else `none in this folder`.
- `fileText(d)`: `name · size · block N · folder`, with `folderText` naming a file in
  the root `models folder` (its relative folder is `''` or `.`).

## Globals

None.

## Changes (2026-12-14, structured rows)

`html` and `curatedHtml` (strings) became `MARKUP`, `TEMPLATES` and `curated` (data); `selectedValue` is new (the option list no longer marks the selected entry).
