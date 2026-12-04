# RemoteConversationPolicy

`core/network-sharing/host/conversations/RemoteConversationPolicy.js`

The explicit allow list of conversation calls a device with `shareConversations` may make. Anything not named is
refused. A test walks every call the web shim ([HostConversations](../../webapp/public/js/shim/HostConversations.md))
can send and fails on one that is not listed.

## Calls (`METHODS`)

| Target of the first argument | Calls |
|---|---|
| none | `list`, `search`, `create` |
| conversation | `get`, `messages`, `rename`, `delete`, `archive`, `pin`, `autotitle`, `setTools`, `setReasoningEffort`, `clearMessages`, `artifacts`, `meta.get`, `meta.set` |
| message | `variants`, `setVariant`, `updateMessage`, `deleteMessage` |
| artifact | `artifact.delete` |

Absent on purpose: `export` (writes a file on the host), `wipeAll`, `addMessage`, and the gear panel's tool denylist
and "Suggest replies" writes the web chat does not offer.

## Methods

- `decide(method)`: `{ allowed: true, arity, target }` or `{ allowed: false, reason }`.
