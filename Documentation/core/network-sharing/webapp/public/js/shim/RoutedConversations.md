# RoutedConversations

`core/network-sharing/webapp/public/js/shim/RoutedConversations.js`

The `conv` surface the web chat uses: each call goes to the device store ([ShimConversations](ShimConversations.md))
or the host ([HostConversations](HostConversations.md)), whichever owns that conversation
([ConversationOwnership](ConversationOwnership.md)).

## Behaviour

- `list` and `search` return both. While the host shares its conversations, the device's own rows carry
  `localOnly: true`, which the sidebar shows as a "This device" pill ([ConversationList](../../../../../llm-server/ui/js/chat/sidebar/ConversationList.md));
  without the host's list the device rows come back exactly as before, unmarked. `backgroundCount` is the host's.
- `create` goes to the host when it shares, else to the device.
- `variants` and `setVariant` go to the host when it shares (the device keeps no branches).
- `deleteMessage(conversationId, messageId)` is the device's shape; `deleteMessage(messageId)` (the desktop's) goes to
  the host when it shares.
- `onChanged(cb)`: the host's `{ conversationIds, listChanged }` change messages
  ([ConversationLiveUpdates](ConversationLiveUpdates.md)), the same key and shape as the desktop preload's
  `conv.onChanged`, so the shared sidebar reloads in place on a phone too.

## Methods

- `new RoutedConversations({ local, host, ownership, live })`; `surface()`; `list(opts)`; `search(q)`;
  `combined(localReply, hostReply)`; `merge(local, host)` (pinned first, then newest).
