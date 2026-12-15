# TaskMessageRepository

`extensions/personal-hub/board/TaskMessageRepository.js`

Plain queries over `hub_task_messages`: the conversation on a task, both
comments pulled from the remote tracker (`direction = 'remote'`) and messages
written here (`direction = 'local'`) that are pushed back to it, and notes
written here that stay in the Hub (`direction = 'note'`, the session notes of
[BoardService.addNote](BoardService.md)): `unsyncedForSource` reads only
`local` rows, so a note is never retried to a tracker.

## Methods

- `get(id)`, `listForTask(taskId, { limit? })` oldest first,
  `findRemote(taskId, remoteId)`.
- `insert({ id, taskId, remoteId?, author, body, at, direction, synced })`.
- `markSynced(id, remoteId)`, `markSyncError(id, error)`.
- `unsyncedForSource(sourceId)`: local messages of the source's tasks that
  have not reached the tracker, oldest first (the sync's retry list).
- `listBetween({ from, to, limit = 500 })`: messages written in `[from,
  to)`, newest first, each with its task's `taskTitle`, `sourceId` and
  `taskUrl` (for the timeline, [TimelineService](../timeline/TimelineService.md)).

Rows hydrate to `{ id, taskId, remoteId, author, body, at, direction, synced,
syncError }`.
