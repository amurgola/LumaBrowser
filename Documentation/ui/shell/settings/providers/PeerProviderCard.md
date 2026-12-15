# PeerProviderCard

`ui/shell/settings/providers/PeerProviderCard.js`

The card of a paired Network Sharing peer. `TEMPLATE` is its `providerCard:peer` template ([ProviderCardShell](ProviderCardShell.md)`.template` around the summary and security line, endpoint, model select, Refresh and Remove, the Network Sharing link). `row(config, peer, open)` adds the summary, the Encrypted / Unencrypted line with its tooltip, the peer's error, the endpoint, the model options and the Refresh state. `pickModel`, `refresh(config, row, ctx)` (shows "Refreshing..." until the list is drawn again) and `remove` (asks first) go through the provider list and the sharing client and announce `sharing:peers-changed`. `summary(config, peer)`, `parts(config, peer)`.

## Globals

Reads `window.sharingAPI`.
