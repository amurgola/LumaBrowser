# GambitCli

`tools/gambit/GambitCli.js`

The `run-gambit` command (thin entry `scripts/run-gambit.js`). The gambit grades browser navigation, artifacts and
live modules, which are Electron services, so it boots the real app through the e2e launcher on a temp data dir
seeded from the user's settings.db, calls the same Model Testing actions the add-on's Setup tab calls
(`llmDiagAPI.setup.invoke('model-testing', ...)`, see [ModelTestingActions](../../extensions/model-testing/ModelTestingActions.md)),
and prints the report.

## Methods

- `execute(argv)` resolves the exit code:
  1. parse ([GambitArgs](GambitArgs.md)); a bad argument writes the error and returns 2;
  2. `--help` prints `USAGE` (0). The suites are the definitions named with `--suite`, the gambit without one
     ([TestSuiteCatalog](../../extensions/model-testing/TestSuiteCatalog.md)`.definitions()`); an unknown id
     writes `unknown suite: X (available: ...)` and returns 2. `--list` prints
     [GambitSuiteLister](GambitSuiteLister.md) over each suite, under a `Label (id)` heading when there are
     several (0);
  3. launch (failure: `ERROR: could not launch the app: ...`, 2);
  4. `--model`: finds the downloaded model whose path or label contains the text in the add-on's `state`
     (`testing model: <path>`), else lists the `available:` paths and returns 2; without it the run tests the
     default model; `--ctx`: `setDefaults({ contextSize })`;
  5. exposes `__gambitTick` and polls the add-on's `status` every second from the page, printing
     [GambitProgressFormatter](GambitProgressFormatter.md) lines to stderr, so `--json` stdout stays clean;
  6. announces a filtered run, each experiment and the tool router choice, then invokes
     `run { modelPath, suiteIds, toolRouter, options }` raced against `--timeout`, and flushes the progress lines
     the last poll missed from the result's `outcomes`;
  7. `--out` writes each report's `raw { suiteId, toolRouter }` reply (`{ modelPath, ranAt, suiteId, toolRouter, report }`)
     as JSON: to the path itself for one report, else to `rawFileFor` (`run.json` becomes
     `run.math.router-on.json`); prints each report with `GambitReportFormatter.format` under its suite's name,
     or as JSON with `--json` (the report itself for one, a list of `{ suiteId, toolRouter, report }` for
     several); returns 0 when every report has `overall >= 0.7`, else 1. A refused run or any throw returns 2.
  The app is closed unless `--keep-open`.
- `GambitCli.runOptions(opts)`: the `{ filter, nativeHistory, nativeTools, agentEffort, parallel, promptExperiments }`
  a suite reads from the run (`filter` null without `--group`/`--task`).
- `GambitCli.rawFileFor(outPath, run)`: the `--out` file of one report among several.
- `EXTENSION_ID` `model-testing`, `POLL_MS` 1000.
