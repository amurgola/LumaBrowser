# Pairings

`extensions/moonlight/hosts/Pairings.js`

The pairings under way, one per host. Pairing is the one-time step in which the user enters a PIN on the host so that it trusts the relay.

## Methods

- `start(client, hostId, onPaired)` -> `{ pin, pinPageUrl }` as soon as the relay names the PIN. The pairing goes on in the background, and `onPaired` runs once the host has taken the PIN.
- `of(hostId)` -> `{ state, pin, pinPageUrl, error }` or `null`. `state` is `waiting` or `failed`; `error` says why the last one failed. A pairing that succeeds is dropped, since the host then shows as paired.
- `isWaiting()`: whether any pairing waits for its PIN.
- `forget(hostId)`: drops what is known about a host's pairing. A pairing forgotten while it waits stays forgotten, whatever the host answers later.

`pinPageUrl` is `https://<host>:<HTTP port + 1>/pin`: Sunshine and Apollo serve their own web pages, the PIN page among them, one port above the host's HTTP port.
