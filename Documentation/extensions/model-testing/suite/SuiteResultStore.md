# SuiteResultStore

`extensions/model-testing/suite/SuiteResultStore.js`

One test suite's stored grades per model weights path and tool router state, owned by a
[TaskSuite](TaskSuite.md). Extends the core
[SettingsMapStore](../../../core/database/SettingsMapStore.md), loaded through
[CoreRequire](../CoreRequire.md), over the LLM service's settings database.

## Methods

- `new SuiteResultStore(settingsDb, storageKey)`: one store per suite. The gambit's key is
  `core.llmServer.gambitResults` (the key from when it lived in core, kept so every grade
  saved before the move still shows); a basic suite's is `ext.model-testing.results.<id>`.
- `byModel()` `{ [modelPath]: [{ report, ranAt, canceled, toolRouter }] }`, listed in the
  order unrecorded, `off`, `on`.
- `save(modelPath, entry)` with `entry: { report, ranAt?, canceled? }`: the router state is
  read from `report.meta.toolRouter`. Returns the stored record, or null for a run that is
  not kept. Kept only when `entry.report.coverage.ran` is present and not 0. Stored without
  `raw`, with `ranAt` defaulting to now.

## Stored shape

`{ [modelPath]: { off?: record, on?: record, unrecorded?: record } }`. A value written
before router states were recorded is the record itself (`{ report, ranAt, canceled }`)
and reads as the `unrecorded` slot, with `toolRouter: null`.

## Why

- The tool router changes which tools a model is offered, so the same suite on the same
  model is two different measurements. Each state keeps its own grade and a new run
  replaces only its own, which is what lets the tab show them side by side.
- An unrecorded grade stays until the model has both an `on` and an `off` grade: until
  then it is the only thing a new run can be compared with.
- A suite run costs minutes to an hour of model turns, so a cancelled run that scored
  nothing must not erase a grade. The raw per-task transcripts are megabytes and are
  handed to the renderer for download instead, so `raw` is stripped even if a caller
  passes it.
