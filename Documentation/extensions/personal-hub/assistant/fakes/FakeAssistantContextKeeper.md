# FakeAssistantContextKeeper

`extensions/personal-hub/assistant/fakes/FakeAssistantContextKeeper.js`

Fake AssistantContextKeeper: an AssistantContext held in memory, built from what a test seeds with set(), with remember() putting the newest item first (up to RECENT_LIMIT) and attach() rebuilding builtAt on every event.

## Construction

`constructor(options = {})`

## Methods

- `set(parts)`: Replaces parts of the held context (board, waiting, parked, openIncidents, recent, backlog, focus). Fake only.
- `current()`
- `refresh(at)`
- `remember({ item, triage = null, decision = null })`
- `attach()`

Stands in for [AssistantContextKeeper](../correlation/AssistantContextKeeper.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
