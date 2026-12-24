# GuideViewer

`ui/shell/settings/general/GuideViewer.js`

Shows the bundled extensions guide in a modal over Settings, closed by its button or a backdrop click. A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) mounted on its own overlay element (`.gs-guide-modal`, whose own click is the backdrop handler); the guide body is the chat's [MarkdownRenderer](../../../../core/llm-server/ui/js/markdown/MarkdownRenderer.md) output (escaped first) written with `res-html` (a rendered document, an allowed exception).

## Methods

- `show(type)`.

## Globals

Reads `window.electronAPI.getGuide`.
