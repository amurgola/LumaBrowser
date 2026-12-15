# FakeInvestigator

`extensions/personal-hub/assistant/fakes/FakeInvestigator.js`

Fake Investigator: applies to the items a test says (every item by default, or a predicate) and answers what was scripted for investigate (default: no evidence, confirmed null).

## Construction

`constructor({ id = 'fake-investigator', applies = () => true, ...options } = {})`

## Methods

- `get id`
- `appliesTo(item)`
- `investigate(item)`

Stands in for [Investigator](../triage/Investigator.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
