# TestReportCard

`extensions/model-testing/ui/TestReportCard.js`

One test's stored report for the picked model as a ResonantJs row template (`mtReport`, with `mtGroup` for a
capability group row) and the row it is drawn from. Registered on the [ModelTestingTab](ModelTestingTab.md) view.

## Members

- `TestReportCard.templates()`: the report section (overall score badge, band, worst decile, a table of groups,
  coverage and when it ran, Download raw results or the note that raw results are gone). The group row
  (`mtGroup`) is a `<tr>` string; ResonantJs parses table parts through a `<template>` element.
- `TestReportCard.row(suite, stored, hasRaw)`: the row for one suite's stored result.
- `TestReportCard.percent(fraction)`, `TestReportCard.scoreTone(fraction)`: the score text and badge tone (a
  status colour only below "usable").
- `RAW_GONE`, `TEMPLATE`, `GROUP_ROW`.
