# LiveConversationTurns

`core/network-sharing/host/conversations/LiveConversationTurns.js`

The host-backed web turns running now, one per conversation (the newest wins). One instance lives on
`SharingHostService.conversationTurns`, so every listener the sharing router is mounted on (REST gateway, web
backend, TLS listener) finds the same turns.

## Methods

- `begin({ conversationId, assistantMessageId, owner })`: a new [LiveTurnBroadcast](LiveTurnBroadcast.md).
- `get(conversationId)`: the running turn or null; `running()`: `[{ conversationId, assistantMessageId }]`.
- `subscribe(listener)`: `listener({ op: 'started' | 'finished', conversationId, assistantMessageId })`; returns the
  unsubscribe.
