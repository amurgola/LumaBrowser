# PromptPreviewPanel

`core/llm-server/ui/js/setup-ui/advanced/PromptPreviewPanel.js`

The "System prompt preview" panel: the exact system prompt of a Tools-on turn from the current settings.

## Methods

- `new PromptPreviewPanel(chatApi)` (a getter for `llmDiagAPI.chat`).
- `mount(host)`: draws the panel once into its slot of the canvas; it is its own ResonantView and stays across
  canvas redraws.
- `show()`: fetches `previewSystemPrompt({ withImages })` and shows the summary, the segment groups and the prompt.
- `settled()`, `PromptPreviewPanel.summary(result)`, `segmentGroups(segments)`, `shown(result)`.

## Kept across canvas redraws (2026-11-14)

[AdvancedView](AdvancedView.md) rebuilds the whole canvas on every `render()`, and the panel used to come back hidden, so an opened prompt (a tall block) vanished and the page jumped on any redraw (ISSUES.md 37, residual). The panel now keeps its last result and checkbox state the way [TestRenderPanel](TestRenderPanel.md) keeps its last results; a redraw does not fetch again.

## Globals

None.

## Shared look (2026-11-29)

The panel is a `.card` with a `.card-head` (title, the Image attached `.luma-check`, a compact Show prompt button).
`PromptPreviewPanel.segmentGroups(segments)` lists the segments as two labelled rows of `.luma-tag`s, "In this
prompt" and "Left out", instead of filled and hollow circle glyphs.
