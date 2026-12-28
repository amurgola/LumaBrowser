# DiscoveryRoutes

`core/network-sharing/host/routes/DiscoveryRoutes.js`

`/sharing` discovery and pairing routes. Routing only.

## Methods

- `new DiscoveryRoutes(service, auth)`; `mount(router)` adds:
  - `GET /info` (no auth): `service.getInfo()`, whose `signIn` list names the kinds of sign-in the host takes and whose `signInOptions` list gives the page that starts each single sign-on.
  - `POST /pair` (`requireEnabled`): the body is `{ pin }`, `{ apiKey }` or
    `{ username, password }`, each with an optional `peerHint`. The PIN field
    also takes a user's access key, so the desktop client signs in with one
    unchanged; with a `username` only the `password` is read. The secret goes to
    `service.pair(secret, { ip: IpClass.clientIp(req), peerHint, username, req })`
    ([SharingSignIn](../SharingSignIn.md)), answered by `PinPairing.toReply`
    (200 `{ token, name, user }`, 401, or 429 with `retryAfterMs`).
  - `GET /resources` (`requireToken`): `service.buildManifest(req.sharingToken)`.
  - `GET /client` (`requireToken`): `service.clientInfo(req.sharingToken)`, what this client may use beyond chat
    (`{ name, user, notifications, dashboard }`); the Android app reads it on every start.
