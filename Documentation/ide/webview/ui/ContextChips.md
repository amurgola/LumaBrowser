# ContextChips

`ide/webview/ui/ContextChips.js`

The context chips above the composer, each with a remove button that asks the host to drop it: the page view's list
`chips` drawn in `#chips` (`res-container`, so `#chips:empty` hides the strip) from the `chip` template.

## Methods

- `ContextChips.TEMPLATES`, `ContextChips.initialState()`, `ContextChips.handlers(page)` (`removeContext`).
- `new ContextChips(view)`; `paint(items)`: one keyed row per context item `{ glyph, label }`.
- `ContextChips.label(item)`: `path`, `path:12` or `path:12-30`; `selection` without a path.
