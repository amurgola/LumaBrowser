# HubTask

`extensions/personal-hub/assistant/models/HubTask.js`

A board task as the assistant sees it: the Hub task (hub_tasks) with where it came from, its context, its assistant state (open, parked, waiting on a delegate, done), the resurface time of a parked task, the inbound items linked to it and the board facts the ranking reads.

## Fields

- `id`: `requiredText()`
- `origin`: `oneOf(TaskOrigin, 'Board')`
- `contextId`: `optionalText()`
- `title`: `text()`
- `state`: `oneOf(TaskState, 'Open')`
- `resurfaceAt`: `time()`
- `parkedReason`: `text()`
- `dueAt`: `time()`
- `itemIds`: `listOf()`
- `columnKey`: `text()`
- `url`: `text()`
- `createdAt`: `time()`
- `sourceId`: `optionalText()`: the tracker source a synced task came from; null for a task that lives only in the Hub (added by workstream G, so the store can read a board task's context from its source and a later sync-back can tell tracker tasks apart).
