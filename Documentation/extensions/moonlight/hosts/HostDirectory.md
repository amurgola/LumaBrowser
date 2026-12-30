# HostDirectory

`extensions/moonlight/hosts/HostDirectory.js`

The hosts the relay knows (a host is a computer that runs Sunshine or Apollo), each with its name, whether it is paired, whether it answers, and its apps.

## Methods

- `new HostDirectory({ relay, pairings })`: [Relay](../relay/Relay.md) and [Pairings](Pairings.md).
- `overview({ refresh, settle })` -> `{ hosts: [{ id, name, paired, state, apps: [{ id, title }], pairing }], checking }`. `refresh` starts asking the hosts again without waiting; `settle` waits until every host has answered. `checking` is true while hosts are being asked or a pairing waits.
- `add(address)` -> the added host. `address` is a name or an IP address, with `:port` after it when the host does not use the usual one. An IPv6 address has colons of its own, so it takes a port only in the bracketed form `[fe80::1]:48989`. Throws when it is empty.
- `remove(hostId)`: the host is gone from the list at once, and stays gone when a refresh that was under way hears from it afterwards.
- `wake(hostId)` (Wake-on-LAN), `quitApp(hostId)`.
- `pair(hostId)` -> `{ pin, pinPageUrl }`: the PIN to enter on the host, and the host's own page for it.
- `find(reference, { fresh })` -> one host by name (any case) or id; without a reference, the one paired host. What is already known answers at once; `fresh` asks the hosts first. Throws when it names no host, when several hosts carry the name (the message asks for the id of one), or when several are paired and none was named.
- `HostDirectory.appOf(host, reference)` -> one of the host's apps by title (any case) or id; without a reference, the one titled Desktop, else the first. The error for an unknown app lists the ones there are.

## States

`checking` (not answered yet), `offline`, `free` (on, running no app), `busy` (on, running an app).

## Why

The relay asks every host over the network, which takes seconds for one that is off. So the list is kept and refreshed in the background while callers read what is known so far. The app list of a host that is off is the last one it gave.
