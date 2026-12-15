# FakeCheckScheduler

`extensions/personal-hub/assistant/fakes/FakeCheckScheduler.js`

Fake CheckScheduler: registrations in memory; tick runs every registered check whose next run is due (all of them the first time), records the run, and injects failing results through the given signal intake. A check that throws is recorded as Error and the others still run.

## Construction

`constructor({ intake = null, ...options } = {})`

## Methods

- `register(check)`
- `tick(at)`
- `list()`

Stands in for [CheckScheduler](../signals/CheckScheduler.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
