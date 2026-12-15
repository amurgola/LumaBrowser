# FakeCheck

`extensions/personal-hub/assistant/fakes/FakeCheck.js`

Fake Check: a check with the identity a test gives it, answering healthy unless run is scripted (a CheckResult or its fields, or a function of the options).

## Construction

`constructor({ id = 'fake-check', name = 'Fake check', contextId = null, system = '', intervalMs = 300000, ...options } = {})`

## Methods

- `get id`
- `get name`
- `get contextId`
- `get system`
- `get intervalMs`
- `run(options = {})`

Stands in for [Check](../signals/Check.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
