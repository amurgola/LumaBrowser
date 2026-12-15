# GuideViewer

`ui/shell/settings/general/GuideViewer.js`

Shows the bundled extensions guide in a modal over Settings, closed by its button or a backdrop click. A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) mounted on its own overlay element (`.gs-guide-modal`, whose own click is the backdrop handler); the guide body is [GuideMarkdown](GuideMarkdown.md)'s escaped-then-rendered HTML written with `res-html` (a rendered document, an allowed exception).

## Methods

- `show(type)`.

## Globals

Reads `window.electronAPI.getGuide`.
