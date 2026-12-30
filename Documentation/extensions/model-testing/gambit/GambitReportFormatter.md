# GambitReportFormatter

`extensions/model-testing/gambit/GambitReportFormatter.js`

Renders a [GambitReport](GambitReport.md) as the one-screen console summary
printed by the CLI runner (`scripts/run-gambit.js`).

## Methods

- `GambitReportFormatter.format(report, title = 'Model compatibility gambit')` returns the
  text: the title (the suite's name) with `meta.modelName` (else `meta.modelPath`, else
  `(unknown model)`), the runtime when known, `Tool router: on|off` when the run recorded
  it, one line per group (score, label padded to 26, `passed/n tasks
  passed` or the health detail), the OVERALL line with band and worst decile,
  coverage with each skip reason, then each failed task with up to four of its
  failed checks.
