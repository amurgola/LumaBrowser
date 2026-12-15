# FakeDigestService

`extensions/personal-hub/assistant/fakes/FakeDigestService.js`

Fake DigestService: entries come from collect() (a test or the integration hands it Digest decisions); build takes everything collected since the last build (Empty when nothing), deliver pushes through the given DevicePush (or nowhere) and emits DigestDelivered. One digest per slot.

## Construction

`constructor({ push = null, ...options } = {})`

## Methods

- `collect(entry)`: Adds one entry (a DigestEntry or its fields) to the next digest. Fake only.
- `build(slotAt)`
- `deliver(digestId)`
- `current()`
- `list({ limit = 20 } = {})`

Stands in for [DigestService](../pulse/DigestService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
