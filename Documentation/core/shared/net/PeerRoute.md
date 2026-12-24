# PeerRoute

`core/shared/net/PeerRoute.js`

Where a paired computer is, as seen from this one, and whether what is sent to it is encrypted. The chat shows these
two facts beside a paired computer's models, in place of the word "(shared)" its models used to carry.

## Methods

All static.

- `PeerRoute.of(endpoint, address = null)` -> `{ place, encrypted }`, or null for an endpoint that is not an http(s)
  URL. `encrypted` is true for `https`. `place` is one of `PLACES`:
  - `computer`: a loopback address, or the name `localhost`;
  - `network`: a private, link-local or carrier-NAT address (`NETWORK_CLASSES` of [IpClass](IpClass.md); the last is
    where Tailscale puts its peers), a bare machine name, or an mDNS name (`.local`);
  - `internet`: any other address or name.
  The host's own IP decides when it is one; else `address` (what the name resolved to) does; else the name's shape.
- `PeerRoute.resolve(endpoint, lookup?)`: the IP the endpoint's host is reached at: the host itself when it is an IP
  (nobody is asked), else what DNS answers within `LOOKUP_TIMEOUT_MS`; null when it does not resolve. `lookup` is a
  test seam with `dns.promises.lookup`'s shape.

## Who uses it

[SharingClientService](../../network-sharing/client/SharingClientService.md) resolves a peer's address on pairing and
on every refresh and stores it on the peer; [PeerProviderConfigs](../../network-sharing/client/PeerProviderConfigs.md)
writes the route into the peer's provider config; [ChatModelList](../../llm-server/chat/router/ChatModelList.md) puts
it on the peer's model rows (and reads it off the endpoint for a config stored before routes were recorded).

## Limits

A public name that resolves to a private address (a home domain pointed at a LAN machine) is "network" once the
address is known, and "internet" until then. An http connection across a VPN is reported as not encrypted, because
that is what this app's own connection is; the VPN's encryption is not something it can see.
