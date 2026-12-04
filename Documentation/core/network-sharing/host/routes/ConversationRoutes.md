# ConversationRoutes

`core/network-sharing/host/routes/ConversationRoutes.js`

`/sharing/conversations` routes for a device with `shareConversations`. Routing only.

## Methods

- `new ConversationRoutes(service, auth)`; `mount(router)` adds, each behind `requireShareFlag('shareConversations')`
  (403) and a backend check (503 without a [RemoteConversations](../conversations/RemoteConversations.md)):
  - `POST /conversations/invoke` `{ method, args }` (bearer only): `RemoteConversations.invoke`, as JSON.
  - `GET /conversations/events` (browser credential, since an EventSource sends no header): a new
    [ConversationEventStream](../conversations/ConversationEventStream.md).
  - `GET /conversations/:id/live` (bearer only): attaches to the reply being written in that conversation
    ([LiveTurnBroadcast](../conversations/LiveTurnBroadcast.md)), the stream so far and then the rest; 204 when none
    runs or the conversation is not visible.

The turn itself is `POST /llm/v1/chat/completions` with `luma_host_conversation`
([HostConversationTurn](../conversations/HostConversationTurn.md)).
