# FakeCorrelator

`extensions/personal-hub/assistant/fakes/FakeCorrelator.js`

Fake Correlator: incidents in memory. An item attaches to the open incident with the same context and affected system (silently, changedPicture false, unless scripted); an item with an affected system and nothing to match opens one incident and one task through the given task store; anything else is a plain item. Emits the contract's events.

## Construction

`constructor({ tasks = null, ...options } = {})`

## Methods

- `correlate(item)`
- `resolve(incidentId)`
- `resolveForTask(taskId)`
- `split({ itemId })`
- `merge({ intoIncidentId, fromIncidentId })`

Stands in for [Correlator](../correlation/Correlator.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
