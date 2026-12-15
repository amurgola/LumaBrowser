# PlacementRows

`core/llm-server/ui/js/setup-ui/advanced/PlacementRows.js`

The rows above the lanes: the allocation gate, the "split LLM context" toggle and the "combine GPUs" picker.

## Methods

- `gate()`: the gate notice entry for the canvas `notices` list.
- `contextSplit()`: the split-context toggle's value.
- `combine()`: `{ combineOpen, combineDisabled, combineTitle, combineChoices }` for the combine row.
- `PlacementRows.picked(choices)`: the device refs the user ticked, in order.

## Globals

None.

## Shared look (2026-11-29)

`gate()` is a notice: neutral (`ok`) when the layout can be allocated, a warning with the title "Run a test render
before allocating" when not; it keeps the `adv-gate` class (its row key is `gate-open` or `gate-closed`; the old
`data-gate` attribute is gone). Rows are `.adv-row` with `.luma-check` checkboxes; the buttons are `.luma-btn`
(Combine has the stroked plus icon, Cancel is a ghost), and remote GPUs in the picker carry
[PlacementText](PlacementText.md)`.remoteTag`.

## ResonantJs (2026-12-13)

The notice is drawn by the shared `notice` template of [UiTemplates](../../templates/UiTemplates.md) in the
canvas's `.adv-notices` list; the combine choices are `advCombineChoice` rows of
[PlacementTemplates](PlacementTemplates.md) (the old `data-dev` / `data-ref` input attributes are gone).
