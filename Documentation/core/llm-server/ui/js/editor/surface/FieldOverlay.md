# FieldOverlay

`core/llm-server/ui/js/editor/surface/FieldOverlay.js`

Keeps an editor's element exactly over a field the page owns, so the page's own textarea or input gains the editor's layers without being moved, wrapped or restyled. The element sits after the field, covers its box, lets every press through to it, and its layers (`.pe-mirror`, `.pe-marks`, `.pe-preview`) take on the field's text layout.

## Methods

- `constructor(host, field)`: `host` is the editor element, already placed right after `field`.
- `start()`: adds `pe-overlay` to the host, places it and follows the field's size with a `ResizeObserver`.
- `stop()`.
- `sync()`: places the host over the field's box again and copies the field's text styles to the layers. The right padding grows by the field's scrollbar width, and a one-line input gets a line as tall as its box, as an input centres its text. [FieldSurface](FieldSurface.md) calls it before anything shows, because the field may have moved.
