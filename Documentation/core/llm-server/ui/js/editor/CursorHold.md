# CursorHold

`core/llm-server/ui/js/editor/CursorHold.js`

An [EditorFeature](EditorFeature.md) (`ID` `hold`) an editor's owner adds to say when nothing should be offered at the cursor: its own menu is open, the text is not the writer's for the moment, or a suggestion would cost more than it gives. [CodeSuggestions](../code/CodeSuggestions.md) uses it to wait while the writing model holds the docked chat's prompt cache.

## Methods

- `constructor(isHeld)`: `isHeld(editor)` returns true while the editor should offer nothing at the cursor.
- `holdsCursor()`: `isHeld(editor)` as a boolean, so the editor's `isCursorHeld()` is true and the suggestion feature stays quiet.
