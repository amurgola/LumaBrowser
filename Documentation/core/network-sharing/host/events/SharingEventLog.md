# SharingEventLog

`core/network-sharing/host/events/SharingEventLog.js`

The sharing host's recent events (host alerts and finished web chat replies) in an in-memory ring of 200, so a
client that reconnects with `Last-Event-ID` gets what it missed. Owned by
[SharingHostService](../SharingHostService.md) as `events`; published through `publishEvent(fields)`.

## Methods

- `new SharingEventLog({ capacity = 200, now, bootId })`.
- `publish({ kind, title, body, path, owner })`: stores and announces
  `{ id, kind, title, body, time, path, owner }`. `id` is `<boot>-<seq>`; title is clipped to 120 characters and
  body to 400 (whitespace folded); `path` must start with `/` (anything else becomes `/`); `owner` is the credential
  id a conversation event belongs to, or null for a host-wide alert.
- `since(lastEventId)`: events after that id, oldest first. No id replays nothing; an id from another boot replays
  the whole ring (everything in it is newer than the client's last event); an id of this boot that already fell out
  of the ring replays the ring from its oldest newer event.
- `subscribe(listener)`: `listener(event)` for each new event; returns the unsubscribe. A throwing listener does
  not stop the others.

## Why

Nothing is persisted: events are alerts, not records. The ring only has to cover a phone's reconnect gap (a
network change, Doze, a host restart). Boot-scoped ids let a client tell "the host restarted" from "I am up to
date" without a clock.
