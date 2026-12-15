# QuantPicker

`core/llm-server/ui/js/image-setup/QuantPicker.js`

The image catalog's quant picker over `files.diffusion.quants`.

## Methods

- `quantsFor(model)` (null below two rungs), `catalogDefaultId(quants, diffusion)`, `defaultId(model, vramBytes)` (largest quant that fits, else the catalog default), `totalBytes(model, quantId)`, `entries(model, vramBytes)` (the row's `quant` list, none or one picker: `selectId` `imgQuant-<id>`, `value` the preselected best fit, `options`, the VRAM `note`), `selected(row)` (the picker's value on the row, undefined without one).

## Globals

None.

## Changes (2026-12-14, structured rows)

`html` became `entries` (row data) and `selected` reads the row, not the DOM.
