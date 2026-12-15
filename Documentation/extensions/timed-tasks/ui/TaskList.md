# TaskList

`extensions/timed-tasks/ui/TaskList.js`

The Timed Tasks panel's task rows: the `tasks` list of the panel's view, drawn
with [TimedTasksTemplates](TimedTasksTemplates.md)' `ttTask` rows (empty state
`ttEmpty`), keyed by task id so a row keeps its element across reloads.

## Methods

- `new TaskList({ invoke, runList, form, reload })`: `reload()`
  refetches the tasks and calls `render` again; `form` may be null.
- `attach(view)`: the panel's view, once mounted; draws.
- `handlers()`: `toggleRuns`, `runTask`, `openTaskMenu` for the view.
- `render(tasks)`: one row per task (status dot, name, Paused badge, Run and
  overflow buttons, [TaskRowText](TaskRowText.md) meta line, last error, the
  run history from [TaskRunList](TaskRunList.md)`.fields`, shown while the row
  is expanded). Reloads the expanded task's runs.
- `draw()`: writes the rows from what is known (also called by the run list).
- `tick()`: redraws, so relative times stay current; only changed text is
  written.
- `loadRuns(taskId)` / `reopenRuns(taskId)`: load the expanded row's history
  through [TaskRunList](TaskRunList.md); `reopenRuns` first resets to the
  newest page.
- `expandedId` getter.

Clicking a row (outside its actions and detail) expands or collapses its runs.
Run calls `triggerNow` (the button reads `Running` and is disabled while the
call runs or the task is running), alerts `Run failed: <error>`,
then reloads. The overflow menu ([OverflowMenu](../../ui-kit/ui/OverflowMenu.md))
offers Pause/Resume (`updateTask(id, { enabled })`), Edit (opens the form) and
Delete, which confirms `Delete "<name>" and all of its run history?` (danger)
before `deleteTask`.

## Globals

Reads `window.LumaModal` through Dialogs.
