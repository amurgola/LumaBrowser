# MonacoGhost

`core/llm-server/ui/js/editor/surface/MonacoGhost.js`

The faint suggestion in a Monaco editor, for [MonacoSurface](MonacoSurface.md). The first line is text injected right at the cursor (a collapsed decoration with `after` content, class `pe-code-ghost`, no cursor stops), which Monaco lays out with the line itself, so it lands exactly where the next character would and pushes what follows on the line to the right. Further lines show in a view zone opened under the cursor's line (`pe-code-ghost-lines`), in the editor's font, size, weight, line height and letter spacing, so they sit in the code's columns. Neither touches the text or its undo history. Tabs show as the model's `tabSize` in spaces. Styled in `core/llm-server/ui/css/text-editor.css`.

## Methods

- `constructor(monaco, codeEditor)`.
- `show(index, suggestion)`: index is an offset into the model's text; replaces what was shown. `false` when there is no model or no suggestion. A suggestion that starts with a line break has no injected part, only the zone.
- `hide()`, `isShown()`, `suggestionAt(index)` (the whole suggestion while it still sits at index, else `''`).
