# LlmServerBroadcast

`core/llm-server/ipc/LlmServerBroadcast.js`

Pushes LLM server events to every live renderer.

## Methods

- `LlmServerBroadcast.wire(runtimeServer)` relays the supervisor's `state-change`
  and `log` events on `core.llmServer.serverEvent` as `{ type, payload }`.
- `LlmServerBroadcast.relayArtifactData(artifactDataStore)` relays the store's
  `change` events on `core.llmServer.artifactData.changed` as `{ rootId, rev, keys }`.
- `LlmServerBroadcast.toAll(channel, message)` sends to every non-destroyed
  webContents; a renderer that throws is skipped.
- `SERVER_EVENT_CHANNEL`, `ARTIFACT_DATA_CHANNEL`.

## Why

Renderers drop artifact-data events whose `rev` is not newer than their cache,
which also mutes the writer's own echo.

## Conversation jobs

`relayConversationJobs(jobs)` sends every [ConversationJobs](../chat/jobs/ConversationJobs.md)
event to all renderers on `core.llmServer.convJobs.event` as `{ type: 'changed' | 'finished', payload }`.
`conversationJobPosted({ conversationId, jobId, messageId })` sends `{ type: 'posted', payload }`
on the same channel once the outcome message is in the thread.
`hostTurnStarting({ conversationId, requestId })` sends `{ type: 'turn', payload }` on the
same channel when the app is about to start a chat turn by itself (a background task's
results). Ids only: a page that wants the turn asks for its stream
([HostTurnFollowers](HostTurnFollowers.md)), so the conversation's text goes to the pages
that follow it and no others.
`backgroundTaskShown({ conversationId, messageId, taskId, artifacts })` sends
`{ type: 'shown', payload }` on the same channel when a background task's artifacts were
just stored on the reply that started it
([BackgroundTaskDisplay](../chat/tasks/BackgroundTaskDisplay.md)). `artifacts` is
`[{ id, title, type }]`: ids and titles only, never the task's result or image data; the
page fetches the bytes by id.

## Defaults changes

`LlmServerBroadcast.relayDefaults(llmServerService)` (wired beside `wire` in LlmServerIpcHandlers) sends every change of the launch defaults to all renderers on the server event channel as `{ type: 'defaults-changed', payload: { defaults } }`. The Setup page's Defaults card redraws on it. The other subscribers of the channel act only on the types they know.

## Conversation changes

`relayConversationChanges(chatStore)` (wired in LlmServerIpcHandlers next to
`conv.autotitle`) subscribes a [ConversationChangeRelay](ConversationChangeRelay.md) to
`ChatStore#onChange` and sends its gathered `{ conversationIds, listChanged }` on
`core.llmServer.conv.changed` (`CONVERSATIONS_CHANGED_CHANNEL`), so the chat sidebar and the side
panel's history follow writes made anywhere in the main process. Returns the unsubscribe.

## Mode changes

`relayModes(modeRegistry)` (wired in LlmServerIpcHandlers next to `chat.listModes`) sends
`{ type: 'modes-changed', payload: {} }` on the server event channel whenever a chat mode is
registered or removed ([ChatModeRegistry](../chat/ChatModeRegistry.md) `onChange`). A mode can
appear after the chat page loaded: "Chat with agent" registers only once the first custom agent
exists, and an add-on installed while the app runs registers its modes then.
[ChatSubscriptions](../ui/js/chat/ChatSubscriptions.md) refetches the list on it.
