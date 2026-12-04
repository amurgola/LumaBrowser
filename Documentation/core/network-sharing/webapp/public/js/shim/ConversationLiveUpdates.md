# ConversationLiveUpdates

`core/network-sharing/webapp/public/js/shim/ConversationLiveUpdates.js`

Keeps the web chat in step with the host's own conversations without a reload.

## Behaviour

- One change stream ([HostConversationCalls](../transport/HostConversationCalls.md)`.watch`), opened when the first
  subscriber arrives or a full list runs, and only while the host shares its conversations with this sign-in.
- Each `{ conversationIds, listChanged }` message goes to the `conv.onChanged` subscribers (the shared sidebar's
  `applyRemoteChange` reloads the list in place).
- When the conversation on screen (`window.LumaChatMode.activeConversationId()`) is among the changed ids, is a host
  conversation, still exists and is not being streamed by this device ([HostChatTurnRunner](HostChatTurnRunner.md)
  `isBusy`), the chat's own `luma-open-conversation` event redraws it from the host.

## Methods

- `new ConversationLiveUpdates({ calls, ownership, runner, win })`; `subscribe(cb)`; `ensure()`; `stop()`;
  `onChange(change)`.
