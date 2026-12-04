# HostChatTurnRunner

`core/network-sharing/webapp/public/js/shim/HostChatTurnRunner.js`

The shim's `chat2` for a conversation the host keeps. The turn goes out as a host-backed turn
([HostConversationTurn](../../../../host/conversations/HostConversationTurn.md)): the host writes the prompt and the reply
and reads its own history. Nothing is stored on the device.

## Methods

- `new HostChatTurnRunner({ api, events })`.
- `chat2(args)`: the desktop chat2 args, sent with `hostConversation: true`, `userMessage`, `regenerateMessageId`,
  `editMessageId` and the usual web chat flags. The host's first frame (`meta`) names the stored ids, re-emitted as
  the chat's `meta` event; then `delta`, `reasoning-delta`, side-channel events (artifact urls made web-reachable by
  [TurnRecorder](TurnRecorder.md)) and `done` or `error`. Resolves `{ success, conversationId, assistantMessageId }`.
- `follow({ conversationId, requestId })`: re-emits a reply still being written on the host under `requestId`; false
  when none runs. Not yet wired into the chat page (see the sharing feature page).
- `chatAbort()`: aborts the fetch, which posts the turn id to the host's abort route.
- `isBusy(id)`: true while this device streams a reply there, and for `SETTLE_MS` (2 s) after, so the host's own
  change notices about that reply do not redraw the thread.
