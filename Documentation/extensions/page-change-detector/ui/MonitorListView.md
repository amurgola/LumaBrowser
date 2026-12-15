# MonitorListView

`extensions/page-change-detector/ui/MonitorListView.js`

The Page Monitors panel's head summary and monitor rows, as ResonantJs pieces
on the panel view built by [PageMonitorsRenderer](PageMonitorsRenderer.md).

## Members

- `ROW`, `TEMPLATES` (`pcdMonitorRow`, `pcdNoMonitors`, `pcdBadge`, plus the
  [MonitorHistoryTemplates](MonitorHistoryTemplates.md)): a row with status
  dot (`UiParts.dot`), Paused / live / `N el` badges (with their tooltips; the
  badges sit in a `display: contents` list so the row's gap still spaces
  them), change count, Check (`UiParts.button`, `Checking` and disabled while
  checking) and more buttons, URL link, meta line, last error, and the inline
  history while it is open. The row calls `toggleHistory`, its controls
  `check`, `more`, `openUrl` and `stay`. `STATE`: `countText`, `statusText`,
  `monitors`.
- `new MonitorListView(invoke)`; `attach(view)` gives it the panel view.
- `render(monitors)`: summary and keyed rows; a refresh rewrites only what
  changed. `tick()` (every 30 s) does the same, so only meta lines move.
- `toggleHistory(id)`: one row expanded at a time; loads its history.
- `loadInlineHistory(id)`: `getHistory(id, 10)`: `Loading...`, then the
  summary `N change(s) in the last M check(s)` with the changed entries,
  `No changes recorded yet.`, `No checks yet...` or `Could not load history.`
- `monitor(id)`, `collapse(id)`, `expandedId`.

## Globals

None (opening a URL is the caller's action).
