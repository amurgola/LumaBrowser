# HostConversationTurn

`core/network-sharing/host/conversations/HostConversationTurn.js`

`POST /sharing/llm/v1/chat/completions` with `luma_host_conversation: true`: a web chat turn on one of the host's
own conversations. Extends [ChatCompletionTurn](../llm/ChatCompletionTurn.md), so the model gate, the guest tool
list (no host-only tools, nothing on this computer's own addresses), the thinking dial and the wire format are the
ordinary shared web chat turn's. [LlmRoutes](../routes/LlmRoutes.md) picks it with `HostConversationTurn.wanted(body)`.

## Body fields beyond the ordinary web chat turn

| Field | Meaning |
|---|---|
| `luma_host_conversation` | `true`: run on the host's conversation |
| `luma_conversation_id` | the host conversation; absent creates one titled from the message |
| `luma_user_message` | the typed text (absent on a regeneration) |
| `luma_regenerate_message_id`, `luma_edit_message_id` | a regeneration or an edit, as the desktop chat2 takes them |

`messages` is still required but not used: the host's stored history is what the model reads. An `agentId` in the
body is ignored; an agent chat answers as the agent stored in the host's meta.

## Flow

1. Refused 403 without `shareConversations` for the calling credential, 503 without a chat store, 404 or 409 from
   [HostTurnRecord](HostTurnRecord.md)`.peek`.
2. The ordinary validation (model gate, agent, router).
3. `HostTurnRecord.open` writes the user side and the placeholder; the turn then streams on the stored history,
   with the host's stored plan, and `hostConversation` goes to `proxyAgent` so the agent run's artifacts and plan
   belong to that conversation ([GuestTurnDispatch](../../../llm-server/chat/router/GuestTurnDispatch.md)).
4. The stream goes through a [LiveTurnBroadcast](LiveTurnBroadcast.md) from
   `service.conversationTurns`: the device that started the turn is its first follower, and the first frame is a
   `luma.event` `meta` with `{ conversationId, userMessageId, assistantMessageId, userArtifacts }`.
5. Every hook runs the store's first (`joinHooks`), so the reply is stored before the device hears a terminal.

A device dropping off does not cancel the turn (`_watchDisconnect` is empty): the reply goes on and is stored, and
`GET /sharing/conversations/:id/live` attaches to it. Stop still works by turn id (`/llm/v1/chat/abort`), and an
aborted or failed turn finalises the row as the desktop does.
