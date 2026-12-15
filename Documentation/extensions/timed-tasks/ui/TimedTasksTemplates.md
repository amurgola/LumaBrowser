# TimedTasksTemplates

`extensions/timed-tasks/ui/TimedTasksTemplates.js`

The row templates of the Timed Tasks panel, registered on the panel's view
(`panel.html` binds `#ext-tt-barTaskList` to `tasks`).

## Members

- `TASK` (`ttTask`): `.luma-dockpanel-row` (`data-task-id`, `is-open` while
  expanded): `.luma-dot` with its title, `.luma-dockpanel-rowname`, the
  `Paused` badge, `.tt-run-btn` (`data-task-id`, Run or Running, disabled while
  busy) and `.tt-more-btn` (the ExtIcons `MORE` icon), `.luma-dockpanel-rowmeta`,
  `.luma-dockpanel-rowerr` (shown with an error), then `RUNS`.
- `RUNS`: `.luma-dockpanel-detail` (`data-runs-for`, shown while expanded):
  `Could not load runs.`, `No runs yet. Click Run to try it now.`, or the
  `.tt-runs` list with the `.tt-runs-pager` (Newer, `.tt-runs-range`, Older).
- `RUN` (`ttRun`): `.tt-run` (`data-run-id`, `tt-run--expandable` for a long
  response): status badge, `.tt-run-time`, `.tt-run-dur`, the webhook badge,
  `.tt-copy-log-btn`, then `.tt-run-preview` or, expanded, `.tt-run-full`.
- `EMPTY` (`ttEmpty`): `No timed tasks yet. Click New task to schedule a prompt
  that runs on its own.`
- `TEMPLATES`: the three by name.

Handlers named here: `toggleRuns`, `runTask`, `openTaskMenu`
([TaskList](TaskList.md)); `newerRuns`, `olderRuns`, `toggleRunFull`,
`copyLog` ([TaskRunList](TaskRunList.md)).

## Globals

None.
