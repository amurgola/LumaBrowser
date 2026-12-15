# RunListView

`extensions/ext-test-harness/ui/RunListView.js`

The Test Harness "Run history" list as ResonantJs pieces, drawn by the
[TestHarnessRenderer](TestHarnessRenderer.md) bottom-bar view.

## Members

- `ROW`, `EMPTY`, `TEMPLATES` (`thRunRow`, `thNoRuns`, plus the
  [RunDetailView](RunDetailView.md) templates): a `.th-run-item` (status word
  with the status as its class, test, variant when set, start time, duration,
  summary with ` | N pass, M fail`) and, shown while `open`, its
  `.th-run-detail` with the Copy as MD button (`UiParts.button`, label
  `copyLabel`, disabled while `copyBusy`) and the detail markup. A row click
  calls `toggleRun`, a click inside the detail `keepOpen`, the button `copyRun`.
- `row(run, expanded)`: the keyed row; `expanded` is `{ runId, detail }` for
  the open run or null. Every row carries the detail's properties, empty while
  it is shut.
