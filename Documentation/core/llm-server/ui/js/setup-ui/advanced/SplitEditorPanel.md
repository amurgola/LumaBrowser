# SplitEditorPanel

`core/llm-server/ui/js/setup-ui/advanced/SplitEditorPanel.js`

The LLM split editor panel: boundary slider, overflow target and Apply / Cancel.

## Methods

- `render(body)`, `drawBar(panel, editor)`, `overflowGb(editor)`.

## Globals

None.

## Shared look (2026-11-29)

The editor is a `.card` with a `.card-title` ("Split LLM: N GB total"); the overflow targets are a `.luma-segmented`
control (selected `.active`), and Apply / Cancel are `.luma-btn` (Apply primary).
