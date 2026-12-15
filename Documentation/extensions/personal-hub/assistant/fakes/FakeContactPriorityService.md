# FakeContactPriorityService

`extensions/personal-hub/assistant/fakes/FakeContactPriorityService.js`

Fake ContactPriorityService: contacts in memory (seed them with addContact), the user's flag kept as given, inference answering what a test scripted (default: not a priority, "No title or tie suggests it.") and never overriding the user. Emits ContactPriorityChanged.

## Construction

`constructor(options = {})`

## Methods

- `addContact(contact)`: Seeds a contact (a Contact or its fields).
- `get(contactId)`
- `isPriority(contactId)`
- `setByUser(contactId, isPriority)`
- `infer(contactId)`
- `inferUnset(options = {})`

Stands in for [ContactPriorityService](../priority/ContactPriorityService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
