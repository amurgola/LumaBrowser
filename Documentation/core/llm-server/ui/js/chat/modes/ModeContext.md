# ModeContext

`core/llm-server/ui/js/chat/modes/ModeContext.js`

What an extension chat mode's client hooks receive, and the safe way to call
them (a throwing hook is swallowed).

## Methods

- `forHooks()`: `{ api, conversationId, modeId, meta (getters), rootEl,
  sendTurn(text), setMeta({ data }) (merges and persists meta.data),
  applyBackground(b64OrUrl, mime), clearBackground(), refresh(), busy(), setTitle(title), showCode() }`.
  `setTitle` names the open conversation (store, sidebar and header), for a mode that starts without a first
  turn and so has no exchange to title it from; an empty title is ignored. `showCode` switches the LLM tab to the
  Code editor over the conversation's folder: it runs the Code-surface report first
  ([CodeSurfaceReporter](CodeSurfaceReporter.md)), because the mode switch only offers Code for a conversation
  that report has named, and resolves `false` (staying in the chat) when there is no folder. `busy()` is `ChatState.busy()`: a
  turn streams or the conversation is held for its reaction ([ReactionHold](ReactionHold.md)); mode actions such as
  removing a turn check it.
- `forEvents()`: adds `turnElForMessage(id)` and `streamingTurnEl()`. `turnElForMessage` falls back to the live
  turn only while that turn has no message id of its own or carries the id asked for; otherwise `null`, so an
  event for an earlier reply (its reaction still running while a newer turn streams) never lands on the newer turn.
- `composerEls()`: `{ composer, textarea, bar }`.
- `callHook(name, ...args)`, `callHookAsync(name, ...args)`.
