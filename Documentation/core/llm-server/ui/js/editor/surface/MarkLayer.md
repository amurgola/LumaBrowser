# MarkLayer

`core/llm-server/ui/js/editor/surface/MarkLayer.js`

The tints behind stretches of a field's text (an @mention, the @ prompt being typed): a layer laid out like the field (the same rules as the [GhostLayer](GhostLayer.md) mirror), its text invisible and each mark a span with the class it was given, so the tint sits under the letters and scrolls with them. With nothing to tint the layer is left empty: it is rendered on every edit, and a second laid-out copy of a long text cost about 6 ms a keystroke at 100,000 characters. It knows nothing of mentions: a feature hands marks to the editor (`editor.mark`), and [FieldSurface](FieldSurface.md) draws them here.

## Methods

- `MarkLayer.MARKUP`, `constructor(layer, input)`.
- `render(text, marks)`: `marks` is `[{ start, end, className }]`, never overlapping.
- `syncScroll()`.
