# AiActivityRows

`ui/shell/activity/AiActivityRows.js`

The AI Activity panel's rows as data: background runs first, then one group per model queue (name, concurrency
line, tasks with a status dot, label, status and elapsed time). A queue with no tasks shows Idle (the template's
empty state).

## Methods

- `groups(state, now)`, `modelName(modelId)`, `elapsed(ms)` (static). `state` is an
  [AiActivityState](AiActivityState.md).

## Globals

None.
