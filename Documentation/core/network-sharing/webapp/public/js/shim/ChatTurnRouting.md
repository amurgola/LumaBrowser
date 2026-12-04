# ChatTurnRouting

`core/network-sharing/webapp/public/js/shim/ChatTurnRouting.js`

The shim's `chat2` and `chatAbort`. A turn on a device conversation, or any turn while the host keeps no conversations
for this sign-in, runs on the device as before ([ChatTurnRunner](ChatTurnRunner.md)); a turn on a host conversation, or
a new chat when the host shares them, runs host-backed ([HostChatTurnRunner](HostChatTurnRunner.md)).

## Methods

- `new ChatTurnRouting({ local, host, ownership })`; `chat2(args)`; `chatAbort()` (both runners).
