# AssistantTaskRepository

`extensions/personal-hub/assistant/worklog/AssistantTaskRepository.js`

Plain queries over the board's tasks (hub_tasks) as the assistant sees them: each task with the columns the assistant adds (context, origin, assistant state, resurface time, why it was parked), whether its board column finishes it (the done column, or a column the user marked "My part is done", `hub_board_columns.my_part_done`), and the inbound items linked to it. A task in such a column reads `Done`. Open tasks on the active board, parked tasks whose resurface time has come, tasks waiting on a delegate, and setting those columns. Creating and moving tasks stays with the board (BoardService and TaskRepository). Each task also carries `sourceId`, the tracker source it was synced from (null for a Hub-only task).

## Construction

`constructor(db)`: db is the extension's DatabaseService.

## Methods

- `get(taskId)`
- `listActive(limit = 2000)`: Tasks on the active board: not archived, not hidden, not in a finishing column (`COLUMN_FINISHED`), not parked, not waiting.
- `listDueToResurface(at)`: Parked tasks whose resurface time is at or before at.
- `listParked()`
- `listWaiting()`
- `setState(taskId, { state, resurfaceAt = null, parkedReason = '' })`: state: Open (clears the stored state), Parked or Waiting; resurfaceAt and parkedReason only mean something for Parked and are cleared otherwise.
- `completedAt(taskId)`: when TaskCompleted was announced for the task, or null.
- `setCompletedAt(taskId, at)`: sets or (null) clears that mark.
- `setOrigin(taskId, { origin, contextId = null })`: origin: a TaskOrigin; contextId: the task's own context ('' or null: read from its source's rules).
