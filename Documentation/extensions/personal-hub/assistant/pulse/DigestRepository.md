# DigestRepository

`extensions/personal-hub/assistant/pulse/DigestRepository.js`

Plain queries over hub_assistant_digests: one digest per slot time, found by slot, the most recent ones (the Hub's digest area), and recording delivery.

Table: `hub_assistant_digests`, rows as `Digest`.

## Methods

- `bySlot(slotAt)`
- `recentDelivered(limit = 20)`: Delivered digests, newest first.
- `markDelivered(id, { deliveredInHubAt, deliveredTo = [] })`: deliveredTo: [{ deviceId, at, ok }].
