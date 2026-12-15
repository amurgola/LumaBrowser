# FakeAssistantTaskStore

`extensions/personal-hub/assistant/fakes/FakeAssistantTaskStore.js`

Fake AssistantTaskStore: tasks in memory (seed board tasks with addTask), with the contract's state changes and events (TaskCreated, TaskParked, TaskResurfaced, TaskCompleted once per completion, from `complete` or `noticeDone`); park refuses a missing resurface time. A three-column board (`todo`, `doing`, `done`; set `columns` to change it): `moveTo` changes the column and a move into done (or into a column with `myPartDone: true`) completes; `addNote` keeps the notes in `notes`.

## Construction

`constructor(options = {})`

## Methods

- `addTask(task)`: Seeds a task already on the board (a HubTask or its fields). Fake only.
- `get(taskId)`
- `listActive()`
- `listParked()`
- `listWaiting()`
- `create(task)`
- `park(taskId, { resurfaceAt, reason = '' } = {})`
- `dueToResurface(at)`
- `resurface(taskId)`
- `markWaiting(taskId)`
- `reopen(taskId)`
- `complete(taskId)`
- `noticeDone(taskId)`
- `attachItem(taskId, itemId)`
- `statusesOf(taskId)` answers from `this.statuses` (`taskId -> { current, statuses: [{ status, columnKey }] }`, none by default); `setStatus(taskId, status)` moves the task to that status's column (done completes it).
- `listColumns()`, `moveTo(taskId, columnKey, { status })`, `addNote(taskId, text)`

Stands in for [AssistantTaskStore](../worklog/AssistantTaskStore.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
