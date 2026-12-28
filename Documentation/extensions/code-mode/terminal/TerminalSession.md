# TerminalSession

`extensions/code-mode/terminal/TerminalSession.js`

One connected terminal or IDE client.

## Frames

Client -> host: `hello { cwd, agent?, conversationId?, approval?: 'ask'|'never', suggest?, origin?: 'terminal'|'ide', client?, resumeOrNew? }`,
`prompt { text, images?, context? }`, `followup { text }`, `approve { decision }`,
`abort`, `list-agents`, `history`, `open-in-app`, `commit-message { requestId?, diff, files?, hint?, cwd? }`.

Host -> client: every router event verbatim, plus `ready`, `busy`, `queued`,
`followup-start`, `agents`, `history { conversationId, messages: [{ role, content }] }`
(the stored turns, for a client that must replay a resumed session: the ACP
adapter), `suggest`, `approve-result`, `abort-result`,
`open-in-app-result`, `commit-message-result` and `bridge-error { message, code }`
(`not-ready`, `bad-cwd`, `no-agent`, `no-model`, `no-conversation`, `not-code`, `no-session`, `empty`).

## Methods

- `hello(p)`: resolves the cwd (a directory, container paths routed), the agent
  by id or name ([TerminalAgents](TerminalAgents.md)), the model (agent pin,
  else default), then resumes or creates the conversation
  ([TerminalConversations](TerminalConversations.md)). A stale resume id is an
  error for an explicit resume, but an IDE client (or `resumeOrNew`) gets a
  fresh conversation and `ready.resumeMissed`. A second hello drops the
  untouched conversation of the first.
- `prompt(p)`: queues during this session's own turn; refuses with `busy` while
  another chat turn is active (it would abort the person at the screen); runs
  `router.chat({ ..., agent: true, tools: true, approvalOverride })` with the
  stored history and the IDE context block on the model message only.
- `followup`, `approve`, `abort`, `openInApp`, `listAgents`, `history`, `commitMessage`
  ([CommitMessageDrafter](CommitMessageDrafter.md)), `onTurnEnd` (runs the next
  queued follow-up, else a [FollowupSuggester](FollowupSuggester.md) suggestion
  when hello asked for one).
- `dispose()`: stops side completions, releases its hold on the conversation,
  drops a conversation this session created and nobody wrote to, and aborts its
  own in-flight turn.
- While connected the session holds its conversation in the core
  `ConversationHolds.shared` registry (the hold moves when a second hello
  replaces the conversation), so the app's timed clean-up of background
  conversations leaves a session that is still open alone.

## Model and editor frames (2026-12-24)

Client -> host: `list-models`, `set-model { model }` (a listed ref, or null for the app's default),
`editor-request { requestId, method, path, body? }`, `editor-cancel { requestId }`.

Host -> client: `models { models, defaultRef, model, modelLabel, modelChosen, modelPinnedBy }`,
`model { model, modelLabel, modelChosen, modelPinnedBy }`, `editor-response { requestId, status, body }`. `ready`
carries the same four model fields. A refused `set-model` is answered with a `model` frame too, naming the unchanged
model and why (`refused`, `code`: `model-pinned` or `no-such-model`): the clients end a running turn on a
`bridge-error`, and a refused pick is no error of the turn. New `bridge-error` code: `bad-request`.

- The session's model is a [SessionModel](SessionModel.md) (`modelRef` reads it). `hello` opens it with the pick kept
  on the resumed conversation; before each turn, and on `list-models`, it is worked out again and a `model` frame
  goes out when it changed, so a session that follows the default answers with the model the app is set to now.
- `setModel(p)` applies from the next turn, is kept on the conversation
  ([TerminalConversations](TerminalConversations.md)) and is answered with a `model` frame.
- `holdsPromptCacheOn(modelRef)`: that model answers this session, is local, and the conversation has turns.
- Editor calls: [SessionEditorCalls](SessionEditorCalls.md).

A client tells an app that speaks these frames by `ready.modelLabel`; an older app sends none and answers the new
frame types with `unknown frame type`.
