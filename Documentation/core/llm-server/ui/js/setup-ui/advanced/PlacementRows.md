# PlacementRows

`core/llm-server/ui/js/setup-ui/advanced/PlacementRows.js`

The rows above the lanes: the allocation gate, the "split LLM context" toggle and the "combine GPUs" picker.

## Methods

- `gate()`, `contextRow()`, `combineRow()`.

## Globals

None.

## Shared look (2026-11-29)

`gate()` is a [Notice](../../notice/Notice.md): neutral (`ok`) when the layout can be allocated, a warning with the
title "Run a test render before allocating" when not; it keeps the `adv-gate` class and says which in
`data-gate` (`open` / `closed`). Rows are `.adv-row` with `.luma-check` checkboxes; the buttons come from
[PlacementButtons](PlacementButtons.md) (Combine has the stroked plus icon, Cancel is a ghost), and remote GPUs in
the picker carry [PlacementText](PlacementText.md)`.remoteTag`.
