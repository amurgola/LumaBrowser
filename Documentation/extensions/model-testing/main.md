# model-testing (manifest.js, main.js)

`extensions/model-testing/manifest.js`, `extensions/model-testing/main.js`

The Model Testing add-on: tests what a downloaded LLM model can do. The user picks a
downloaded model and the tests to run from a "Model testing" tab in LLM Setup (Developer
group). `distributable`: it is not in the app by default and ships as its own zip
(`npm run build:extensions` writes `dist/extensions/model-testing.zip`). A dev checkout
loads it from `extensions/` like every other extension.

It ships two kinds of test suite:

- the [basic suites](basic/BasicSuites.md): math, JSON formatting, logic and reasoning,
  reading and extraction. One or two minutes each, ticked when the tab opens.
- the [LumaBrowser compatibility gambit](gambit/CompatibilityGambit.md): 30 to 60 minutes,
  the whole job. It lived in core (`core/llm-server/gambit`, the Defaults card's
  "Compatibility gambit" fold and the `core.llmServer.*Gambit*` IPC channels) until 2026-11-18.

A run is played with the tool router on, off, or both one after the other
([ToolRouterSwitch](session/ToolRouterSwitch.md)), and each suite keeps one grade per model
for each router state.

## Entry

- `manifest.js`: id `model-testing`, no declared dependencies (only the always-provided
  `setupTab` surface is used), `main: './main.js'` and
  `setupTab { id, label: 'Model testing', group: 'developer', file: './setup-ui.js', assets: ['./setup-ui.css'] }`.
  The bundle and its asset stay at the extension root because the loader whitelist and
  URL stamping use the basename.
- `main.js` holds one [ModelTestingExtension](ModelTestingExtension.md) and exports
  `{ activate(context), deactivate(), _internals: { handleInvoke } }`.

## Flow

1. Activation registers the Setup handler with `context.setupTab.onInvoke`.
2. The tab ([setup-ui](setup-ui.md)) reads `state`, starts a `run` with a model path,
   suite ids and the tool router choice, and polls `status`
   ([ModelTestingActions](ModelTestingActions.md)).
3. [TestSession](session/TestSession.md) resolves the model through
   [TestTarget](session/TestTarget.md), puts the tool router in each state asked for
   ([ToolRouterSwitch](session/ToolRouterSwitch.md)), plays each picked suite from the
   [TestSuiteCatalog](TestSuiteCatalog.md), and restores the default model and the router
   setting.
4. The `run-gambit` command ([GambitCli](../../tools/gambit/GambitCli.md)) calls the same
   actions from the command line (`--suite math --tool-router both`).

## Adding a test suite

Most suites are task files: add a definition and a `tasks.json` folder to
[BasicSuites](basic/BasicSuites.md) and it shows as one more tick box, run by
[TaskSuite](suite/TaskSuite.md). A suite that needs its own run logic is a class with `id`,
`describe()`, `run()`, `results()` and `save()` (see [TestSuiteCatalog](TestSuiteCatalog.md)),
added to the list the catalog builds.

## Core modules used

Through [CoreRequire](CoreRequire.md): `llm-server/eval/*` (task loading and scoring, shared
with the prompt eval), `database/SettingsMapStore`,
`llm-server/server/ServerLauncher`, `llm-server/ipc/LlmDefaultsUpdater` and
`llm-server/LlmModelsScanner`. The tool router is the LLM service's `groupRouter`. The chat router and the LLM service are read from
`global.__lumaChatRouter` when the tab first asks.
