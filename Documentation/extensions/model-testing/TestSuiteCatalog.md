# TestSuiteCatalog

`extensions/model-testing/TestSuiteCatalog.js`

The test suites a run can select, in display order.

## Methods

- `new TestSuiteCatalog({ llmServerService, chatRouter, suites? })` builds the shipped
  list: the [basic suites](basic/BasicSuites.md) (`math`, `json`, `logic`, `reading`), then
  the [CompatibilityGambit](gambit/CompatibilityGambit.md). `suites` is a test seam.
- `TestSuiteCatalog.definitions()` every shipped suite's definition (`{ id, label, suiteDir, ... }`),
  for a caller that only reads the task files (`run-gambit --list`).
- `describe()` `[{ id, label, description, duration, quick, taskCount }]` for the tab.
- `pick(suiteIds)` the suites with those ids in display order; unknown ids are dropped.
- `results()` `{ [suiteId]: { [modelPath]: [{ report, ranAt, canceled, toolRouter }] } }`.

## The suite contract

A suite is an object with:

- `id`: a stable string (it names the suite in run requests, raw downloads and results).
- `describe()`: `{ id, label, description, duration, quick, taskCount }`. `quick` suites are
  ticked when the tab opens.
- `run({ target, toolRouter, options, startedAt, isAborted, onProgress })`: plays the suite
  against the resolved [TestTarget](session/TestTarget.md), with the tool router in the
  state `toolRouter` names (`'on'` or `'off'`, recorded in `report.meta`), and resolves a report
  (`{ overall, band, groups, coverage, worstDecile, meta, aborted, raw }`). `onProgress`
  takes `{ phase: 'resolved', total, capabilities }` once, then `task`, `turn`, `result`
  and `skip` events ([TestRunLive](session/TestRunLive.md) mirrors them).
- `results()`: the stored grades by model path, one per tool router state.
- `save(modelPath, report, ranAt)`: stores the grade and returns its `ranAt`, or null
  when the run is not one to keep.

[TaskSuite](suite/TaskSuite.md) implements all of it for a suite made of task files.

## Why

"Which tests to run" is a list the user ticks, so each suite owns everything specific to
it (its tasks, its report, where its grades are stored) and the session stays the same
for all of them.
