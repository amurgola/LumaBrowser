# FieldGeometry

`core/llm-server/ui/js/editor/surface/FieldGeometry.js`

Where a character of a text field (a textarea or a one-line input) sits, which the field itself cannot say. A hidden copy laid out with the field's own text styles (width, padding, border, font, line height, wrapping, scrollbar gutter) holds the text up to the character and a marker span, and the marker is measured. [FieldSurface](FieldSurface.md) uses it for `pointAt`, which the selection actions and the history panel float over.

## Methods

- `FieldGeometry.pointAt(textarea, index)` -> `{ left, top, height }` in pixels from the field's top left corner, after its scroll.
