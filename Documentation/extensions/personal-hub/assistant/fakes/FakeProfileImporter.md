# FakeProfileImporter

`extensions/personal-hub/assistant/fakes/FakeProfileImporter.js`

Fake ProfileImporter: reads and validates a profile for real (AssistantProfile), and plans and applies against a scripted world: contextIds { name: id } and contactIds { personKey: contactId } given to the constructor. apply keeps what it would have saved in memory (savedRulings, savedSettings, savedRecurring).

## Construction

`constructor({ contextIds = {}, contactIds = {}, ...options } = {})`

## Methods

- `read(source)`
- `plan(profile)`
- `apply(profile)`

Stands in for [ProfileImporter](../priority/ProfileImporter.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
