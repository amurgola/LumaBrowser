# PlainTextActionRewrite

`core/text-editor/rewrite/PlainTextActionRewrite.js`

The plain text kind of a selection action a feature added (Shorten, Change tone, Check against the story; see [EditorFeatureRegistry](../EditorFeatureRegistry.md)): the messages and JSON shape that ask a chat model to do what the action's instruction says with the selected passage. Each answer is a drop-in replacement with a short note. Used by [RewriteTool](RewriteTool.md) when it is asked for an action.

## Methods

- `messages(context, action, selected, before, after)` -> `[system, user]`. The system message names the action the writer chose (`label`), gives its `instruction` after "What to do:", asks for up to three options under the same rules as a plain rewrite (a drop-in replacement in the writer's voice, nothing repeated from around the passage, @mentions kept, plain text), a note of a few words per option, and, for an action with an `empty` message, an empty options list when nothing needs changing. The editor contexts follow through [ContextPrompt](../ContextPrompt.md), which is where a document's writing context arrives. The user message is [PlainTextRewrite](PlainTextRewrite.md)`.document`.
- `responseFormat(action)`: `{ options: [{ note, text }] }`, one to three options, or none to three for an action with an `empty` message.
- `options(reply, selected, before, after)` -> `[{ text, note }]`: [PlainTextRewrite](PlainTextRewrite.md)`.read`.
- `TEMPERATURE`: 0.6.

## Measured (2026-12-23, Qwen3.8-27B on Basalt)

`node tmp/text-editor-probe/actions.js http://127.0.0.1:8080` (the add-on's actions through the real tool) and `stack.js` (service, routes and add-on over a document the assistant read): Shorten, Expand and Change tone gave three noted options in 0.4 to 0.8 s.
