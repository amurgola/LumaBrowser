# PlacementChips

`core/llm-server/ui/js/setup-ui/advanced/PlacementChips.js`

Builds the model chips (and the split-out context chip) and drops each where the layout puts it.

## Methods

- `distribute(root, tray)`, `chip(item)` (the split affordance only for a measured LLM on a local GPU or group outside a singularity), `contextChip()`, `PlacementChips.container(root, target)`.

## Globals

None.

## State in words (2026-11-29)

A chip no longer opens with a colored dot. `PlacementChips.stateHtml(server)` returns "loaded" (or "loaded, partly in RAM" in the warning color) for a live model and nothing for an idle one. The split button is a ghost [PlacementButtons](PlacementButtons.md) button reading "Split" / "Edit split" (still `.adv-cut`), not a scissors glyph.
