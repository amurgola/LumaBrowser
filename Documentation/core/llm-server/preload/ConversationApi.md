# ConversationApi

`core/llm-server/preload/ConversationApi.js`

llmDiagAPI section `conv`: conversation history (SQLite-backed), its per-conversation options, mode metadata, artifacts and regeneration variants.

A [PreloadSection](PreloadSection.md) merged into `window.llmDiagAPI` by
[LlmTabPreloadApi](LlmTabPreloadApi.md). Subscriptions return their detach.

## Members

| Member | IPC |
|---|---|
| `conv.list(opts)` | invoke `core.llmServer.conv.list` |
| `conv.get(id)` | invoke `core.llmServer.conv.get` |
| `conv.create(data)` | invoke `core.llmServer.conv.create` |
| `conv.rename(id, title)` | invoke `core.llmServer.conv.rename` |
| `conv.delete(id)` | invoke `core.llmServer.conv.delete` |
| `conv.deleteMany(ids)` | invoke `core.llmServer.conv.deleteMany`; `{ success, deleted, failed }` |
| `conv.clearBackground()` | invoke `core.llmServer.conv.clearBackground`; deletes every background conversation, `{ success, deleted, failed }` |
| `conv.getBackgroundRetention()` | invoke `core.llmServer.conv.getBackgroundRetention`; `{ success, hours }` (0 keeps them) |
| `conv.setBackgroundRetention(hours)` | invoke `core.llmServer.conv.setBackgroundRetention`; `{ success, hours }` as stored |
| `conv.archive(id, archived)` | invoke `core.llmServer.conv.archive` |
| `conv.pin(id, pinned)` | invoke `core.llmServer.conv.pin` |
| `conv.messages(conversationId)` | invoke `core.llmServer.conv.messages` |
| `conv.export(conversationId, kind)` | invoke `core.llmServer.conv.export` |
| `conv.addMessage(msg)` | invoke `core.llmServer.conv.addMessage` |
| `conv.deleteMessage(id)` | invoke `core.llmServer.conv.deleteMessage` |
| `conv.updateMessage(id, patch)` | invoke `core.llmServer.conv.updateMessage` |
| `conv.clearMessages(id)` | invoke `core.llmServer.conv.clearMessages` |
| `conv.search(q, opts)` | invoke `core.llmServer.conv.search` |
| `conv.wipeAll()` | invoke `core.llmServer.chat.wipeAll` |
| `conv.autotitle(id)` | invoke `core.llmServer.conv.autotitle` |
| `conv.onChanged(cb)` | subscribe `core.llmServer.conv.changed`: `{ conversationIds, listChanged }` whenever anyone wrote conversations ([ConversationChangeRelay](../ipc/ConversationChangeRelay.md)) |
| `conv.setTools(id, enabled)` | invoke `core.llmServer.conv.setTools` |
| `conv.setDisabledTools(id, names)` | invoke `core.llmServer.conv.setDisabledTools` |
| `conv.setChoices(id, enabled)` | invoke `core.llmServer.conv.setChoices` |
| `conv.setReasoningEffort(id, position)` | invoke `core.llmServer.conv.setReasoningEffort` |
| `conv.meta.get(conversationId)` | invoke `core.llmServer.conv.meta.get` |
| `conv.meta.set(conversationId, patch)` | invoke `core.llmServer.conv.meta.set` |
| `conv.artifacts(conversationId)` | invoke `core.llmServer.conv.artifacts` |
| `conv.variants(group)` | invoke `core.llmServer.conv.variants` |
| `conv.setVariant(messageId)` | invoke `core.llmServer.conv.setVariant` |
| `conv.reacting(conversationId)` | invoke `core.llmServer.conv.reacting`: `{ success, reacting }`, true while a chat mode's post-turn reaction runs there ([ReactionHold](../ui/js/chat/modes/ReactionHold.md)) |

## Conversation jobs

- `convJobs.list(conversationId)` -> `{ jobs }`, `convJobs.cancel(jobId)` -> `{ canceled }`
  (`core.llmServer.convJobs.list` / `.cancel`).
- `convJobs.followTurn(requestId)` -> `{ success, conversationId, notice }`
  (`core.llmServer.convJobs.followTurn`): asks for the stream of a turn the app announced
  with a `turn` event; the turn's chat events then arrive on `onChatEvent` under that
  request id. See [HostTurnFollowers](../ipc/HostTurnFollowers.md).
- `onConvJobsEvent(cb)`: `core.llmServer.convJobs.event`,
  `{ type: 'changed' | 'finished' | 'posted' | 'turn' | 'shown', payload: { conversationId, job?, messageId?,
  requestId?, taskId?, artifacts? } }`. `shown`: a background task's artifacts were stored on the reply
  `messageId` ([BackgroundTaskDisplay](../chat/tasks/BackgroundTaskDisplay.md)).
