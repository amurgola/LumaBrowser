# SplitEditorPanel

`core/llm-server/ui/js/setup-ui/advanced/SplitEditorPanel.js`

The LLM split editor panel: boundary slider, overflow target and Apply / Cancel.

## Methods

- `data()`: the split editor's view values (`splitOpen`, the slider value and max, the bar, the target segments).
- `SplitEditorPanel.move(editor, megabytes)`: the slider's input.
- `SplitEditorPanel.bar(editor)`, `overflowGb(editor)`.

## Globals

None.

## Shared look (2026-11-29)

The editor is a `.card` with a `.card-title` ("Split LLM: N GB total"); the overflow targets are a `.luma-segmented`
control (selected `.active`), and Apply / Cancel are `.luma-btn` (Apply primary).

## ResonantJs (2026-12-13)

The editor is part of the [PlacementCanvas](PlacementCanvas.md) markup (`#splitBar`, `#splitRange`,
`#splitOverGB`, `#splitTargets`, `#splitApply`, `#splitCancel` are kept); this class only builds its data.
