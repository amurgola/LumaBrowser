# MonacoSurface

`core/llm-server/ui/js/editor/surface/MonacoSurface.js`

The [TextSurface](TextSurface.md) over a Monaco editor, so a [TextEditor](../TextEditor.md) can work on code without touching Monaco's DOM. Monaco keeps its own text, undo, keys and drawing; the surface speaks the contract over whichever model the editor holds right now (the open file; the Code surface swaps models per tab), with offsets into that model's text. Mounted through `TextEditor.overlay`; the Code surface does that in [CodeSuggestions](../../code/CodeSuggestions.md).

## Methods

- `constructor(monaco, codeEditor, host)`: the monaco namespace, the Monaco editor, and the TextEditor's element, which `TextEditor.overlay` put right after the editor's container.
- `mount(handlers)`: keeps the editor's element over the container's box ([FieldOverlay](FieldOverlay.md)), and reports to the handlers: `change` (`onDidChangeModelContent`, `inputType` `historyUndo` / `historyRedo` for Ctrl+Z / Ctrl+Y), `key`, `selection` (`pointer` for a mouse selection, else `keyboard`), `scroll`, `blur` (the text loses focus), `press` (`onMouseDown`). The clipboard is not reported.
- `destroy()`: stops listening and clears what it drew; Monaco and its models stay as they were.
- `text`, `setText(text)` (kept in the model's undo history, not reported), `selection` / `select(start, end)` (offsets), `focus()`, `hasFocus()` (`hasTextFocus`), `isComposing()` (between `onDidCompositionStart` and `End`).
- `replace(start, end, text)`: one `executeEdits` between two undo stops, so Ctrl+Z takes it back in one step; the cursor ends after the new text and the change is reported.
- `setReadOnly(locked)`: Monaco's `readOnly` option.
- `pointAt(index)`: Monaco's `getScrolledVisiblePosition`, from the container's top left corner, which the editor's element covers.
- `showGhost`, `hideGhost`, `isGhostShown`, `ghostAt`: through [MonacoGhost](MonacoGhost.md).
- `setMarks(marks)`: decorations with each mark's class as `inlineClassName`.

## Keys

Every keydown goes to the `key` handler first (not while composing). When a feature takes the key (it prevents the default, as the suggestion does for Tab, Right and Escape), the surface also stops it, so Monaco does not run its own command for it: Tab accepting a suggestion does not indent, and Escape dismissing one does not also close Monaco's widgets. A key no feature takes is Monaco's as usual.

## Following the open file

When the editor's model changes, the faint suggestion and the marks go, and the change is reported as `{ source: 'replace' }`, so the editor's text is the new file's. With no model the text is empty and nothing shows.
