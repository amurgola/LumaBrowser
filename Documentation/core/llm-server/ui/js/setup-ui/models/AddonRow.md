# AddonRow

`core/llm-server/ui/js/setup-ui/models/AddonRow.js`

The shared model row ([ModelRowParts](../../models/ModelRowParts.md)) for one add-on model: format, runtime and license tags, "Download & set up" (or Cancel while it runs, disabled with the reason while another runs), the facts, the blurb, and its setup progress block.

## Methods

- `view(m, active)`; `progress(active)` the row's `dl` blocks (one progress strip); `ACTS` (`addon-dl`, `addon-cancel`).

## Globals

None.

## Changes (2026-12-14, structured rows)

Row data instead of HTML blocks (`progressHtml` became `progress`).
