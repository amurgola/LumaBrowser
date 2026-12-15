# TaskSignalsService

`extensions/personal-hub/assistant/correlation/TaskSignalsService.js`

What the board's task detail shows about a task that belongs to an incident, read only, for the [TaskSignals](../../ui/widgets/TaskSignals.md) component. Split and merge go through [Correlator](Correlator.md).

## Methods

- `forTask(taskId)` -> `{ taskId, incident, signals, mergeTargets }`:
  - `incident`: `{ id, state, severity, affectedSystem, summary }`, or null when the task belongs to no incident (then `signals` and `mergeTargets` are empty).
  - `signals`: one per attachment, oldest first: `{ itemId, from, kind, at, line, opened, changedPicture, severityBefore, severityAfter, reason }`. `from` is who or what sent it, `kind` the source in words (Message, Monitor, Scheduled check, Platform alert), `opened` marks the first one.
  - `mergeTargets`: the other open incidents, `{ incidentId, label, affectedSystem }`.

## Construction

`constructor({ incidents, items })`. UI calls it as `call('assistant', 'TaskSignalsService.forTask', [taskId])`.
