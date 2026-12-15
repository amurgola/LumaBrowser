# EditorChat

`core/text-editor/EditorChat.js`

The editor tools' way to a chat model: one-shot completions that are never saved, through the chat router. The router is read on every call, so [EditorService](EditorService.md) can be built before the chat backend is up.

## Methods

- `constructor({ getRouter })`: defaults to `ExtensionGlobals.chatRouter` ([ExtensionGlobals](../shell/extensions/ExtensionGlobals.md)).
- `complete(options)`: passes `options` (`messages`, `modelRef`, `temperature`, `signal`, and so on) to the router's `complete`. Returns `{ text }` or `{ error, aborted? }` and never throws: "The chat models are not ready yet." without a router, else the router's own error message.
