# DeviceRegistration

`extensions/personal-hub/assistant/models/DeviceRegistration.js`

One of the user's registered devices (a paired Network Sharing client, by its credential id) and what it receives: digests, interrupts.

## Fields

- `deviceId`: `requiredText()`
- `label`: `text()`
- `receivesDigests`: `flag(true)`
- `receivesInterrupts`: `flag(true)`
- `createdAt`: `time()`
