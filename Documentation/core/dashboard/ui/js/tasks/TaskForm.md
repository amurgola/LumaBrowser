# TaskForm

`core/dashboard/ui/js/tasks/TaskForm.js`

The "New scheduled update" form as a ResonantJs view (the fields bound to
`form.title`, `form.prompt`, `form.interval`, `form.customMinutes`).

## Methods

- `new TaskForm(api, rootId, onCreated)`, `mount(host)`: name, prompt, interval
  (`INTERVALS`: 15, 30 (default), 60, 360, 1440 minutes, or Custom…; the
  minutes field shows only for Custom). Schedule requires a prompt (focuses it
  otherwise), clears the form once created, and creates
  `{ rootId, title (default "Scheduled update"), prompt, intervalMs }`.
- `TaskForm.minutesFrom(selectValue, customValue)`: custom minutes default to
  45 and never go below 5.
