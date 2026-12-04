# HostTurnRecord

`core/network-sharing/host/conversations/HostTurnRecord.js`

The host's own record of one web chat turn on a host conversation. Used by
[HostConversationTurn](HostConversationTurn.md).

## Methods

- `new HostTurnRecord({ chatStore, getAgentDeps })`; `chatStore` getter.
- `peek(conversationId)`: before anything is written. `{ conversation: null }` for a new chat, `{ conversation,
  agentId }` for one the device may continue (the agent id comes from the host's own meta for an agent chat), or
  `{ refusal: { status, message } }` (404 unknown or hidden, 409 a host-only mode).
- `open(turn)`: `turn` is `{ conversationId, userMessage, regenerateMessageId, editMessageId, modelRef, agentMode,
  images, mediaModels }`. Writes the turn as the desktop chat does: finds or creates the conversation
  ([TurnConversation](../../../llm-server/chat/router/TurnConversation.md), whose regeneration and edit targets own
  the conversation id, checked again after), keeps Tools, the media picks and the model on the conversation (the
  device's pick does not become the desktop's default for new chats), adds the user message or the edit's variant,
  stores image attachments as artifacts, and adds the assistant placeholder (a regeneration's new variant in the
  original slot). Resolves `{ record }` or `{ refusal }`.

The record: `{ conversationId, userMessageId, userArtifacts, assistantMessageId, messages, priorArtifacts, plan,
mediaModels, hooks, fail(err), abort() }`. `messages` is the stored active branch
([StoredHistory](../../../llm-server/chat/router/StoredHistory.md)), which the model reads instead of what the device
sent. `hooks` are a [TurnStream](../../../llm-server/chat/router/TurnStream.md)'s, so the reply row (content,
reasoning, tokens, tool cards) is finalised exactly once whether or not a device still listens.
