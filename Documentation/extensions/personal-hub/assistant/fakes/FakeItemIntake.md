# FakeItemIntake

`extensions/personal-hub/assistant/fakes/FakeItemIntake.js`

Fake ItemIntake: makes InboundItems in memory from a notification (a tag found through the given source tagger on the conversation or the sender makes it a machine item for the tag's context and system) or a report, once per notification, and emits ItemReceived.

## Construction

`constructor({ tags = null, ...options } = {})`

## Methods

- `fromNotification({ notification, thread = null, contextId = null, contactId = null })`
- `fromReport(report)`
- `get(itemId)`

Stands in for [ItemIntake](../signals/ItemIntake.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
