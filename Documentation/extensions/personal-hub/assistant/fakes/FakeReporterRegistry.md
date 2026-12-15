# FakeReporterRegistry

`extensions/personal-hub/assistant/fakes/FakeReporterRegistry.js`

Fake ReporterRegistry: reporters in memory, each token a readable "token-<n>" kept only as a sha256 hash, verify by hash, revoke.

## Construction

`constructor(options = {})`

## Methods

- `register(fields)`
- `verify(token)`
- `revoke(reporterId)`
- `list()`
- `static hash(token)`

Stands in for [ReporterRegistry](../signals/ReporterRegistry.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
