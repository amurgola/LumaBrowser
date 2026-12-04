# HostConversations

`core/network-sharing/webapp/public/js/shim/HostConversations.js`

The shim's `conv` surface for conversations the host keeps: the same keys as
[ShimConversations](ShimConversations.md), each a call through [HostConversationCalls](../transport/HostConversationCalls.md)
answered in the desktop's reply shapes. `addMessage` is refused (only desktop modes use it); `search` passes no
options; `artifacts` rows get the web-reachable view url ([ArtifactViewUrl](ArtifactViewUrl.md)). Every method it sends
must be on the host's [RemoteConversationPolicy](../../../../host/conversations/RemoteConversationPolicy.md) (a test
checks).

## Methods

- `new HostConversations(calls)`; `surface()`; `artifacts(id)`.
