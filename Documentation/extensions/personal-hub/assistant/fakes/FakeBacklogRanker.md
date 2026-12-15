# FakeBacklogRanker

`extensions/personal-hub/assistant/fakes/FakeBacklogRanker.js`

Fake BacklogRanker: ranks the active tasks of the given task store (or the tasks a test set) by due date, then age, with a plain reason; script rank to answer anything else.

## Construction

`constructor({ tasks = null, ...options } = {})`

## Methods

- `rank(options = {})`
- `suggestNext({ excludeTaskIds = [], at = null } = {})`

Stands in for [BacklogRanker](../pulse/BacklogRanker.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
