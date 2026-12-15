# RewriteTool

`core/text-editor/rewrite/RewriteTool.js`

The editor's `rewrite` tool: three different rewrites of the passage the writer selected. Like [SuggestionTool](../suggestion/SuggestionTool.md) it picks its kind from the editor's `contextType` (only [PlainTextRewrite](PlainTextRewrite.md) today) and asks the editor's model.

## Methods

- `constructor({ chat })`: the chat surface ([EditorChat](../EditorChat.md)`.complete`).
- `run({ context, selected, before, after, signal })` -> `{ options }` (up to three strings) or `{ error, aborted }`. Refuses an empty selection or one over 8000 characters without calling the model. Calls `chat.complete` with the context's model (or the app default), reasoning off (`noThink`), temperature 0.8, a 60 s timeout, the kind's JSON schema as `responseFormat`, the AbortSignal, and trace `callType: 'editor-rewrite'`. A reply with no usable option gives "The model gave no usable rewrite. Try again."
- `RewriteTool.NAME` (`'rewrite'`), `RewriteTool.kindFor(contextType)`.
