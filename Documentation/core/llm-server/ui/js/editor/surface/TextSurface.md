# TextSurface

`core/llm-server/ui/js/editor/surface/TextSurface.js`

The contract between an editor's features and the thing the text is typed in (a textarea, a one-line input, a Monaco editor, a block of a note). A feature only talks to this: the text, the selection, an undoable replace, where a character sits, and what to draw over the text. [TextEditor](../TextEditor.md) holds one; [FieldSurface](FieldSurface.md) is the default. The base class throws for the members a surface must implement and does nothing for the rest.

## Methods

- `mount(handlers)`: required. Builds the surface and starts reporting to `handlers`: `change({ inputType })`, `key(event)`, `selection(how)` (`'pointer'` or `'keyboard'`), `scroll()`, `blur()`, `press()`, `clipboard(event, cut)`, `reset()` (the whole text was replaced from outside the editor, a page setting its own field).
- `destroy()`.
- `text` (get): required.
- `setText(text)`: required. Replaces the whole text without reporting a change; the editor reports it.
- `selection` (get): required, `{ start, end }`. `select(start, end)`: required.
- `focus()`, `hasFocus()`, `isComposing()`: true while an input method composes a character, when nothing should be offered.
- `replace(start, end, text)`: required. Puts text over the range as if typed, so the surface's own undo takes it back, and reports the change.
- `setReadOnly(locked)`, `setPlaceholder(text)`.
- `pointAt(index)` -> `{ left, top, height }` from the editor element's top left corner.
- `showGhost(index, suggestion)` -> false when it cannot show it there; `hideGhost()`, `isGhostShown()`, `ghostAt(index)` (the whole suggestion while it still sits at `index`, else `''`).
- `setMarks(marks)`: `[{ start, end, className }]` in text order, never overlapping.
- `showPreview(segments)`: `[{ text, className? }]` shown in place of the text; `null` ends the preview.
