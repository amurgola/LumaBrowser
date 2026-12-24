# FieldSurface

`core/llm-server/ui/js/editor/surface/FieldSurface.js`

The [TextSurface](TextSurface.md) over a plain field: a textarea, or a one-line input. It builds the field inside the editor element with the editor's layers behind it ([MarkLayer](MarkLayer.md), the [GhostLayer](GhostLayer.md) mirror, and the preview of an earlier version over it all), or it works on a field the page already has, which stays where it is while the editor element lies over it ([FieldOverlay](FieldOverlay.md)). The layers share the field's text layout either way.

## Methods

- `constructor(host, resonant, options)`: `host` is the editor element, `resonant` its scoped ResonantJs instance. `options`: `field` (the page's own textarea or input, with the host right after it), `multiline` (false builds an input), `text`, `placeholder`.
- `mount(handlers)`: builds the DOM and reports the field's `input`, `keydown` (not while composing), selection events (`mouseup`, `keyup`, `select`), `scroll`, `blur`, `mousedown`, `copy`, `cut` and composition events to the handlers.
- Over a page's own field it also watches script writes to the field's value ([FieldValueWatch](FieldValueWatch.md)) and reports them as `reset`, since they fire no input event. Its own `setText` is not reported. A key the page already handled (`defaultPrevented`) is not reported to the handlers.
- `destroy()`: removes its listeners, stops the value watch and the overlay; a field the page owns stays in the page.
- `element`: the field.
- `text`, `setText(text)`, `selection`, `select(start, end)`, `focus()`, `hasFocus()`, `isComposing()`, `setReadOnly(locked)`, `setPlaceholder(text)`.
- `replace(start, end, text)`: focuses, selects the range and uses `execCommand('insertText')`, so the browser's undo keeps it; without it, `setRangeText` and an `input` event.
- `pointAt(index)` ([FieldGeometry](FieldGeometry.md)); over a page's field the point is already in the editor element's frame.
- `showGhost`, `hideGhost`, `isGhostShown`, `ghostAt`: through the ghost layer.
- `setMarks(marks)`: through the mark layer. `showPreview(segments)`: fills the `.pe-preview` layer (a `mark` element for a segment with a class) and toggles `pe-previewing` on the editor element.

## Content height (2026-12-24)

`contentHeight()` -> the height the field needs to show all of its text and the suggestion at the cursor. A page that
sizes a field it owns to its text reads it, since a suggestion that wraps below the field's last line is otherwise out
of sight. With a suggestion shown it draws the editor's pending changes first, so it can be read the moment the
suggestion appears.
