# LoraModalMarkup

`core/llm-server/ui/js/image-setup/LoraModalMarkup.js`

Template of the "LoRAs / speed" modal, drawn as a view by [LoraModal](LoraModal.md), which builds its rows and options.

## Members

- `MARKUP`: the dialog: the title with the model's `label`, the curated slot (`.lora-curated`, the `curated` list), the attached list (`.lora-attached`, the `attached` list, `.lora-none` when empty), the "Add a LoRA" picker (`#loraAdd`, bound to `addValue` with `addOptions`, change calls `addPicked`), the Import a file and Browse CivitAI buttons (`data-act="import-lora"`, `"browse-civitai"`), the speed preset checkbox (`#loraPreset`, bound to `preset`), the notes and the footer (error line, Cancel, Save bound to `saveLabel` and `busy`).
- `TEMPLATES`: `loraRow`, one attached LoRA `{ key: name, title, weightText, weightLabel, chips, notes }`: a `.lora-row` with the title, a "high noise" chip for a Wan high-noise entry (`chips`), the weight input (`.lora-weight`, change calls `weightChanged`) and Remove (`data-act="remove-lora"`, calls `removeLora`), then zero or one `.lora-base-note` (`notes`, red when `warn`). `loraCurated`, one curated download `{ key: id, text, blurb, buttonLabel, disabled }` with its `data-act="dl-curated" data-lora-id` button (calls `curatedClick`). `loraChip`, `loraNote`, `loraNone`.
- `addOptions(groups)`: the picker's `res-options` entries from `[{ label, loras }]`: a blank first entry ("Choose from your library…", or "Nothing left to add" when every group is empty), then a `{ label, options }` group per non-empty group, or a flat list for a single unlabeled group. An option reads `<label or name> · <size> · <base>`.

## Globals

None.
