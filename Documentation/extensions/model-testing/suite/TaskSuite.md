# TaskSuite

`extensions/model-testing/suite/TaskSuite.js`

A selectable test suite made of task files. It implements the suite contract of
[TestSuiteCatalog](../TestSuiteCatalog.md); the [basic suites](../basic/BasicSuites.md) are
plain instances and [CompatibilityGambit](../gambit/CompatibilityGambit.md) is a subclass
that only supplies its definition.

## Definition

```
{ id, label, description, duration,      // what the tab shows
  suiteDir,                               // a folder of task JSON files (GoldenSet shape)
  storageKey,                             // the settings key its grades are stored under
  quick?: boolean,                        // short enough to be ticked when the tab opens
  groupLabels?: { [group]: label } }      // the report's rows, in display order
```

## Methods

- `new TaskSuite({ definition, llmServerService, chatRouter, runner?, capabilities?, bridgeTurn?, store? })`
  (defaults `GambitRunner`, `GambitCapabilities`, `GambitBridgeTurn` and a
  [SuiteResultStore](SuiteResultStore.md) over the service's settings database).
- `id`, `describe()` `{ id, label, description, duration, quick, taskCount }`.
- `run({ target, toolRouter, options, startedAt, isAborted, onProgress })`:
  1. loads the task files and applies `options.filter`
     (`No tasks matched that filter.` is thrown when it matches nothing);
  2. detects capabilities, probing the web target only when a task to run requires `web`;
  3. reports `{ phase: 'resolved', total, capabilities, capabilityReasons, filtered }`;
  4. runs [GambitRunner](../gambit/GambitRunner.md)`.runGambit` with a
     [GambitBridgeTurn](../gambit/GambitBridgeTurn.md) over `router.agentBridge`, the target's
     deps and model ref, the experiment switches, the definition's `groupLabels` and the
     [GambitProvenance](../gambit/GambitProvenance.md) meta (which records `toolRouter`);
  5. records context drift and resolves the report (with `aborted` and `raw`).
- `results()` `{ [modelPath]: [{ report, ranAt, canceled, toolRouter }] }`.
- `save(modelPath, report, ranAt)` stores a persistable run under the router state in its
  meta and returns its `ranAt`; a filtered or experimental run returns null and is not stored.
- `TaskSuite.options(options)` the defaulted
  `{ filter: { groups, taskIds }, nativeHistory, nativeTools, agentEffort, parallel, promptExperiments }`;
  `TaskSuite.filterSuite(suite, filter)` the tasks in the named groups or ids (unchanged when
  both lists are empty), null when none match.

## Why

- Every suite plays its tasks through the real agent bridge, the path a chat turn takes,
  so the tool router and the system prompt apply to a math question the same way they do
  for a user. That is what makes the router on/off comparison meaningful for a basic test.
- A filtered or experimental score stored under the model's key would claim a grade the
  model never earned, so only a full stock run is kept. The task filter and the switches
  come from the `run-gambit` command; the tab always runs full suites.
- The web reachability probe waits up to eight seconds offline, so a suite that never
  browses skips it.
