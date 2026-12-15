# LoraCuratedList

`core/llm-server/ui/js/image-setup/LoraCuratedList.js`

Curated LoRAs for the model's family (`loraCatalog`): Download (then attach it in the dialog at the entry's weight, pre-checking the speed preset only for an entry that carries a sampling recipe), In library, or for Wan pairs Download & attach / Attach pair (both halves with the entry's preset, saved beside the LoRAs already attached, then close).

## Methods

- `render()` loads the entries and writes them as the modal view's `curated` rows (`LoraCuratedList.row(entry)`, drawn by [LoraModalMarkup](LoraModalMarkup.md)'s `loraCurated` template).
- `click(row)` (the modal's `curatedClick` handler): the row's button reads "Downloading…" or "Attaching…" while it works and goes back after a refusal.
- `LoraCuratedList.buttonLabel(entry)`.

## Globals

None.
