# TestSession

`extensions/model-testing/session/TestSession.js`

Runs the selected test suites against one downloaded model, with the tool router on, off
or one after the other, one run at a time.

## Methods

- `new TestSession({ llmServerService, chatRouter, catalog, routerSwitch, target?, now?, log? })`
  (defaults a [TestTarget](TestTarget.md)); `catalog` is the [TestSuiteCatalog](../TestSuiteCatalog.md),
  `routerSwitch` the [ToolRouterSwitch](ToolRouterSwitch.md).
- `run({ modelPath, suiteIds, toolRouter, options })`. `toolRouter` is `'on'`, `'off'`,
  `'both'` (every suite with it off, then every suite with it on) or nothing (the user's
  setting):
  1. refuses `A model test is already running.` and, while the LLM service's
     `fitTestRunning` flag is set, `A fit test is running. Wait for it to finish.`;
  2. refuses `Pick at least one test to run.` when no id names a known suite, and
     `The tool router choice is on, off or both.` for any other choice;
  3. opens the [TestRunLive](TestRunLive.md) snapshot, then resolves the target (its error
     is returned), which loads the model;
  4. for each router state: puts the router in it (an error, such as a router that does
     not start, ends the run and is returned), then plays each suite in display order,
     passing the state and `options` through (the CLI's task filter and experiment
     switches), stopping before the next suite once cancel was asked;
  5. after each suite keeps its full report in memory for `raw()` and asks the suite to
     save its grade;
  6. always restores the tool router setting and the default model the run replaced (each
     even when the other fails), then closes the snapshot.
  Resolves `{ success: true, canceled, modelPath, runs: [{ suiteId, toolRouter, report, canceled, ranAt }], outcomes }`
  (reports without `raw`; `ranAt` null when the suite did not keep the run; `outcomes`
  the snapshot's per-task list), or `{ success: false, error }` (a throwing suite included).
- `cancel()` `{ running }`; `status()` `{ running, live }`.
- `raw(suiteId, toolRouter?)` `{ success: true, raw: { modelPath, ranAt, suiteId, toolRouter, report } }`
  (without `toolRouter` the first report held for the suite), or
  `No raw results in memory. Raw transcripts are kept only for the most recent run in this session.`
- `rawIndex()` `{ modelPath, runs: [{ suiteId, toolRouter }] }` that `raw()` can still answer for, or null.

## Why

Shaped like the fit test (single flight, live snapshot, durable results) because it has
the same problem: a long run through finite VRAM. Raw transcripts are megabytes per run,
so only the latest stays in memory and settings never stores them. The snapshot opens
before the model loads so a tab polling during a long load sees the run.

A `both` run that loses its second half (the router does not start) fails as a whole, but
the grades of the first half were saved as each suite finished and their raw reports stay
downloadable.
