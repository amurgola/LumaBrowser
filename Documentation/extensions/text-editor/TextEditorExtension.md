# TextEditorExtension

`extensions/text-editor/TextEditorExtension.js`

Main-process side of the Text Editor add-on. The editor, its tools, its model list and its @mention search are the app's own ([EditorService](../../core/text-editor/EditorService.md), served at `/api/editor`). This add-on extends them by implementing the editor's feature contract ([EditorFeatureRegistry](../../core/text-editor/EditorFeatureRegistry.md)) through `context.textEditor` ([TextEditorSurface](../../core/shell/extensions/TextEditorSurface.md)): the writer's documents with the writing context kept of each ([WritingFeature](writing/WritingFeature.md)) and the Hub as @mentions ([HubMentionFeature](mentions/HubMentionFeature.md)). It also owns the tab its documents page opens in.

## Methods

- `TextEditorExtension.NEEDS_CORE_EDITOR`: the error message when the app is too old to have the core editor.
- `constructor({ writingDelayMs })`: the pause before the background reading (tests pass 0).
- `activate(context)` -> `{ tabs, documents, writing, gatewayInfo }`: throws `NEEDS_CORE_EDITOR` without `context.textEditor`. Builds [EditorTabs](EditorTabs.md) over `context.browser`. With `context.db` it ensures the [DocumentSchema](documents/DocumentSchema.md) and builds the [DocumentService](documents/DocumentService.md) and the [WritingContext](writing/WritingContext.md) (saving a text schedules its reading, choosing a kind restarts it, removing a document forgets it); without a database `documents` and `writing` are null and the page has no documents. It registers a `WritingFeature` (only with a database) and a `HubMentionFeature` over `context.extensions['personal-hub']`, looked up on each use, and handles the IPC channel `ext.text-editor.open` (the toolbar button). `gatewayInfo.baseUrl` is filled by the routes. Core removes the features when the add-on is switched off.
- `deactivate()` (stops the background reading), `getApi()`.
