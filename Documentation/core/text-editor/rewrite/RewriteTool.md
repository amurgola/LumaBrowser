# RewriteTool

`core/text-editor/rewrite/RewriteTool.js`

The editor's `rewrite` tool: three different rewrites of the passage the writer selected. Like [SuggestionTool](../suggestion/SuggestionTool.md) it picks its kind from the editor's `contextType` (only [PlainTextRewrite](PlainTextRewrite.md) today) and asks the editor's model.

## Methods

- `constructor({ chat, findAction })`: the chat surface ([EditorChat](../EditorChat.md)`.complete`), and `findAction(context, id)` -> the selection action a feature added, or null ([EditorFeatureRegistry](../EditorFeatureRegistry.md)`.selectionAction`).
- `run({ context, selected, before, after, signal })` -> `{ options }` (up to three strings) or `{ error, aborted }`. Refuses an empty selection or one over 8000 characters without calling the model. Calls `chat.complete` with the context's model (or the app default), reasoning off (`noThink`), temperature 0.8, a 60 s timeout, the kind's JSON schema as `responseFormat`, the AbortSignal, and trace `callType: 'editor-rewrite'`. A reply with no usable option gives "The model gave no usable rewrite. Try again."
- `run({ ..., action })` with the id of a selection action a feature added: follows that action's instruction instead ([PlainTextActionRewrite](PlainTextActionRewrite.md)), at temperature 0.6, with reasoning off unless the action has `think`. -> `{ options, notes }` (strings in the same order; a note may be empty), `{ options: [], message }` when an action with an `empty` message found nothing to change, or `{ error }` (`ACTION_GONE` when no feature offers the action for this context any more, without calling the model).
- `RewriteTool.NAME` (`'rewrite'`), `RewriteTool.kindFor(contextType)`, `RewriteTool.actionKindFor(contextType)`, `RewriteTool.ACTION_GONE`.
