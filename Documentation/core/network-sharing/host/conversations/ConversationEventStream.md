# ConversationEventStream

`core/network-sharing/host/conversations/ConversationEventStream.js`

One device's `GET /sharing/conversations/events` connection. A
[CredentialSseStream](../events/CredentialSseStream.md) on `shareConversations`: refused 403 without it, and ended as
soon as the key is revoked, the user removed or the flag turned off.

## Frames

- `event: conversations`, `{ conversationIds, listChanged }`: the host's chat history writes (`ChatStore.onChange`),
  gathered by [ConversationChangeRelay](../../../llm-server/ipc/ConversationChangeRelay.md) into the same message the
  desktop sidebars get on `conv.onChanged`. Ids of hidden conversations are left out; a deleted id passes (it cannot
  be checked and names nothing the device did not list).
- `event: turn`, `{ op: 'started' | 'finished', conversationId, assistantMessageId }`: host-backed web turns from
  [LiveConversationTurns](LiveConversationTurns.md). The turns already running are sent first.

## Why its own stream

`/sharing/events` needs `shareNotifications`, replays a ring kept for alerts, and the Android app turns its frames into
notifications. Conversation changes are many and quiet, and need their own permission, so they ride a sibling stream
on the same base, as the Dashboard mirror's events do.
