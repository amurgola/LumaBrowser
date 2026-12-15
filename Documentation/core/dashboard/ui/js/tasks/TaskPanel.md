# TaskPanel

`core/dashboard/ui/js/tasks/TaskPanel.js`

A widget's "Scheduled updates: <title>" modal, a ResonantJs view opened in
the [DashboardModal](DashboardModal.md).

## Methods

- `new TaskPanel({ api, modal, badges, history })`.
- `open(rootId, widgetTitle)`, `refresh()` (redraws the rows; the form keeps
  what was typed), and `mount(host)` / `unmount()` for the modal: one row per
  task (title, "<n> min", " · last run <status>", " · paused", prompt), the empty note,
  the [TaskForm](TaskForm.md), then a badge refresh.
- Row buttons: Run now (shows "Running…", then a status line: "Run finished.
  Widget data is up to date." or "Run failed: <error>"), Pause/Resume, History
  ([TaskHistory](TaskHistory.md)), Delete (two clicks within `DELETE_ARM_MS`
  3000: "Really delete?"). Changes refresh the rows.
