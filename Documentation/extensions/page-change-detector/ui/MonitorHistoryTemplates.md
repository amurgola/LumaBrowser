# MonitorHistoryTemplates

`extensions/page-change-detector/ui/MonitorHistoryTemplates.js`

A monitor's check history as ResonantJs pieces, shared by the panel's inline
history ([MonitorListView](MonitorListView.md)) and the settings page
([MonitorHistoryPage](MonitorHistoryPage.md)). Values are drawn as text.

## Members (static)

- `TEMPLATES`: `pcdHistory` (a Changed entry: ok dot, time, `N chars`, the
  diff box with its stats line and lines), `pcdHistory:run` (a quiet
  `No change` / `No change (N checks)` row with `oldest to newest` times) and
  `pcdDiffLine` (`pcd-diff-add` for `+ `, `pcd-diff-remove` for `- `).
- `collapseNoChangeRuns(items)`: folds consecutive unchanged checks into
  `{ isRun, count, firstTime, lastTime }`.
- `pageRows(items, changedOnly)`: a settings page's keyed rows (`kind`
  `changed` or `run`); runs collapsed only in the all-checks view.
- `recent(history)`: `{ changeCount, changeWords, checkCount, checkWords,
  changes }` for `N change(s) in the last M check(s)` and the changed rows.
- `changedRow(h, index)`, `runRow(run, index)`, `diff(text)`.
- `monitorOptions(monitors)`: `{ value, label }` options, or
  `No monitors yet`.

## Globals

None.
