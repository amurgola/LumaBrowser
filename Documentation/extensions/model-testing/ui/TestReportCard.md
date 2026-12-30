# TestReportCard

`extensions/model-testing/ui/TestReportCard.js`

One of a test's stored reports for the picked model as a ResonantJs row template (`mtReport`, with `mtGroup` for a
capability group row) and the row it is drawn from. Registered on the [ModelTestingTab](ModelTestingTab.md) view.

## Members

- `TestReportCard.templates()`: the report section (the suite's name with `tool router on|off` beside it when
  the run recorded it, overall score badge, band, worst decile, a table of groups, coverage and when it ran, Download raw results or the note that raw results are gone). The group row
  (`mtGroup`) is a `<tr>` string; ResonantJs parses table parts through a `<template>` element.
- `TestReportCard.row(suite, stored, hasRaw)`: the row for one stored result
  (`stored: { report, ranAt, canceled, toolRouter }`), keyed by suite and router state. A group's detail reads
  `passed/n passed`, followed by `failed: <task ids>` when tasks failed, so a low score says where to look
  without the raw download.
- `TestReportCard.percent(fraction)`, `TestReportCard.scoreTone(fraction)`: the score text and badge tone (a
  status colour only below "usable").
- `RAW_GONE`, `TEMPLATE`, `GROUP_ROW`.
