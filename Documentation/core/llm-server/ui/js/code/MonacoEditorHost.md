# MonacoEditorHost

`core/llm-server/ui/js/code/MonacoEditorHost.js`

Creates the Monaco editor once through [MonacoLoader](../monaco/MonacoLoader.md),
with Ctrl+S, the IDE plugins' commands (Ask Luma About Selection on
Ctrl+Alt+L, Add Selection to Chat on Ctrl+Alt+Shift+L, which needs a
selection) and the surface's own: Go to File (Ctrl+P), Find in Files
(Ctrl+Shift+F), Show Problems (Ctrl+Shift+M), Close File (Ctrl+W) and Toggle
Preview (no key). Bound as editor actions they work with the caret in the
editor, where Monaco reads the keys first, and show in its command palette
(F1); outside the editor [CodeEditor](CodeEditor.md) reads the same keys.

## Methods

- `new MonacoEditorHost(host, { onSave, onAsk, onAddSelection, onQuickOpen, onFindInFiles, onProblems, onPreview, onCloseFile, onCreated? }, loader?)`; `ensure()`; fields `monaco`, `editor`. `onCreated(monaco, editor)` hears of the editor once it exists ([CodeWorkspace](CodeWorkspace.md) mounts [CodeSuggestions](CodeSuggestions.md) and attaches [EditorStatus](status/EditorStatus.md) there).
