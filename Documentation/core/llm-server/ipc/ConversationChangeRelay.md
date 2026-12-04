# ConversationChangeRelay

`core/llm-server/ipc/ConversationChangeRelay.js`

Gathers ChatStore change events into one "conversations changed" message for the chat pages.

## Methods

- `new ConversationChangeRelay({ send, timers, now })`. `send(payload)` delivers the message (production: `LlmServerBroadcast.toAll` on `core.llmServer.conv.changed`).
- `watch(chatStore)` subscribes to `chatStore.onChange` and returns the unsubscribe (a no-op without a store).
- `add(event)` gathers one ChatStore event.
- `flush()` sends what is gathered now.

## Payload

`{ conversationIds, listChanged }`. `listChanged` is false when only message bodies were rewritten (`message` + `updated`, a streamed reply being finalised or its tool trace saved), which moves no sidebar row; every conversation write and every added or removed message (it re-sorts the list) sets it.

## Timing

Sent `QUIET_MS` (250 ms) after the last event, and at least every `MAX_WAIT_MS` (1500 ms) while events keep coming, so an agent loop writing messages sends a handful of messages rather than one per row. A `send` that throws is swallowed.
