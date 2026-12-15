# TestRenderTables

`core/llm-server/ui/js/setup-ui/advanced/TestRenderTables.js`

The rows of a test render's result tables, in PlacementItems order.

## Methods

- `timing(timing)`, `placementRows(placement, isAvailable)`, `vramRows(vram, isAvailable)`, `deviceRows(devices)`,
  `secs(ms)`: data for the [PlacementTemplates](PlacementTemplates.md) table row templates.

## Globals

None.

## Shared look (2026-11-29)

Tables use `.luma-table`; section labels are `.adv-test-heading`; the offloaded line is `.adv-offload` (the warning
token) instead of a literal amber color; the VRAM swatch is a single `.adv-leg-item` span.
