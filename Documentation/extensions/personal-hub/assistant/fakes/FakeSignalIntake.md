# FakeSignalIntake

`extensions/personal-hub/assistant/fakes/FakeSignalIntake.js`

Fake SignalIntake: verifies the token through the given reporter registry (unknown tokens throw with code UNREGISTERED), keeps reports in memory, makes the item through the given item intake, and emits SignalReported.

## Construction

`constructor({ reporters, intake, ...options })`

## Methods

- `report({ token, report })`
- `injectFromCheck(registration, result)`

Stands in for [SignalIntake](../signals/SignalIntake.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
