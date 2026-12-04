# TestRenderTables

`core/llm-server/ui/js/setup-ui/advanced/TestRenderTables.js`

The HTML of a test render's results, rows in PlacementItems order.

## Methods

- `timingHtml(timing)`, `placementHtml(placement, isAvailable)`, `vramHtml(vram, isAvailable)`, `secs(ms)`.

## Globals

None.

## Shared look (2026-11-29)

Tables use `.luma-table`; section labels are `.adv-test-heading`; the offloaded line is `.adv-offload` (the warning
token) instead of a literal amber color; the VRAM swatch is a single `.adv-leg-item` span.
