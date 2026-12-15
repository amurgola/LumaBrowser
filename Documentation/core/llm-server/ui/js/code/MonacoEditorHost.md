# MonacoEditorHost

`core/llm-server/ui/js/code/MonacoEditorHost.js`

Creates the Monaco editor once through [MonacoLoader](../monaco/MonacoLoader.md),
with Ctrl+S and the IDE plugins' commands: Ask Luma About Selection
(Ctrl+Alt+L) and Add Selection to Chat (Ctrl+Alt+Shift+L, needs a selection).

## Methods

- `new MonacoEditorHost(host, { onSave, onAsk, onAddSelection, onCreated? }, loader?)`; `ensure()`; fields `monaco`, `editor`. `onCreated(monaco, editor)` hears of the editor once it exists ([CodeWorkspace](CodeWorkspace.md) mounts [CodeSuggestions](CodeSuggestions.md) there).
