# FakeWorkLogService

`extensions/personal-hub/assistant/fakes/FakeWorkLogService.js`

Fake WorkLogService: attach() records every event on the bus as an entry (kind from WorkLogKind when the event has one, else skipped); entries live in memory and read back by day (UTC dates unless a zone is given), context or task, oldest first.

## Construction

`constructor(options = {})`

## Methods

- `attach()`
- `record(entry)`
- `byDay(date, { timeZone = 'UTC' } = {})`
- `byContext(contextId, { start, end })`
- `byTask(taskId)`
- `handleCard(resolution)`

Stands in for [WorkLogService](../worklog/WorkLogService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
