# CodeSuggestions

`core/llm-server/ui/js/code/CodeSuggestions.js`

The app's [TextEditor](../editor/TextEditor.md) laid over the Code surface's Monaco editor, so its suggestions work in code files. [CodeWorkspace](CodeWorkspace.md) mounts it when [MonacoEditorHost](MonacoEditorHost.md) has created the editor. It is a `TextEditor.overlay` with a [MonacoSurface](../editor/surface/MonacoSurface.md), the `suggestion` feature, a [CursorHold](../editor/CursorHold.md) feature and `EditorClient.shared()`, so it offers suggestions only while the app says the editor's AI help is on, and writes with the editor model chosen in Setup. Its context is `{ contextType: 'code', initiator: { kind: 'code', id: 'code-surface', label: 'Code editor' }, tools: ['suggestion'], path, language }`: the open file's path in the folder and Monaco's language id, updated with `updateContext` whenever the editor's model changes (a tab switch). The code kind of the suggestion tool ([CodeSuggestion](../../../../text-editor/suggestion/CodeSuggestion.md)) tells the model both.

The suggestions are held (nothing is offered at the cursor) while the writing model holds the docked chat's prompt cache on a server that keeps one prompt only: the CursorHold asks [ConversationPromptCache](../chat/ConversationPromptCache.md)`.lostTo`, which reads the model and `sidePromptsKept` from the app's capabilities and asks `chatKeepsCacheOn(model)`. On Basalt, and on llama.cpp with its host prompt cache on, nothing is held (2026-12-23). Where it is, another model for the writing help (Setup, Chat defaults) lifts the hold.

The editor's modules load with a dynamic `import()`; when they cannot load or mounting fails it logs a warning and the Code surface carries on without it.

## Methods

- `constructor(activePath, chatKeepsCacheOn?, loadEditor?)`: `activePath()` gives the open file's path; `chatKeepsCacheOn(modelRef)` is true while that model holds the docked chat's prompt cache (never, by default); `loadEditor()` -> `{ TextEditor, MonacoSurface, EditorClient, CursorHold }` (the real modules by default; tests and the verify page give their own).
- `mount(monaco, codeEditor)` -> the TextEditor, or null; never throws. Field `editor`.
