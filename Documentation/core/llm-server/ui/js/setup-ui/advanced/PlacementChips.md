# PlacementChips

`core/llm-server/ui/js/setup-ui/advanced/PlacementChips.js`

Builds the model chips (and the split-out context chip) and drops each where the layout puts it.

## Methods

- `distribute(lanes, tray)`: puts each chip row into the `chips` list of the lane, singularity or tray the layout names.
- `chip(item)`: one chip row (the split affordance only for a measured LLM on a local GPU or group outside a singularity), `contextChip()`.
- `PlacementChips.state(server)`: `{ stateText, offload }` for a live model, empty for an idle one.
- `PlacementChips.container(lanes, target)`: the row a target string names.

## Globals

None.

## State in words (2026-11-29)

A chip no longer opens with a colored dot. It reads "loaded" (or "loaded, partly in RAM" in the warning color) for a live model and nothing for an idle one. The split button is a ghost button reading "Split" / "Edit split" (still `.adv-cut`), not a scissors glyph.

## ResonantJs (2026-12-13)

Chips are data rows drawn by the `advChip` template of [PlacementTemplates](PlacementTemplates.md) (`data-slot`
is the item key, `draggable`). The split button is `draggable="false"` and stops its own mousedown and dragstart,
so a click on it never starts a drag of the chip.
