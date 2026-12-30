# setup-ui.js, setup-ui.css (model-testing)

`extensions/model-testing/setup-ui.js`, `extensions/model-testing/setup-ui.css`

The Setup area's "Model testing" tab. `setup-ui.js` is an ES module entry (the Setup tab host loads a file with
top-level `import` as a module, bundled or installed) that calls
[ModelTestingTab](ui/ModelTestingTab.md)`.register(window)`, which registers
`{ id: 'model-testing', label: 'Model testing', mount, onShow }` with `window.LumaSetupExt` (logs
"[model-testing] LumaSetupExt not present" without the host). The pane is one ResonantJs view drawn by
[ModelTestingTab](ui/ModelTestingTab.md), with each stored report drawn by [TestReportCard](ui/TestReportCard.md).
The manifest's `setupTab.assets` lists both `ui/` files so the gateway serves them.

## Behaviour

- No title of its own: the Setup page already titles the tab, so the head is one line
  saying what the tab is for.
- Model picker: every downloaded chat model from `state.models`, named
  `<display name> · <file stem>` (the display name leaves the quantization out, and two
  files of one model differ only by it), the default marked `(default)` and selected
  first. A run in flight decides the selection.
- Tool router picker: Off, On, or "Both, off then on (every test runs twice)", starting on
  the user's own setting (marked `(your setting)`). A note says what the tool router is,
  that each test keeps one result per state and that the setting is put back afterwards;
  while the choice is not Off and the router model is not on disk it adds that the model
  (about 640 MB) is downloaded first.
- Tests: one tick box per suite with its description, task count, duration and the picked
  model's latest score (both scores when it has one per router state), or "not run yet".
  The quick suites are ticked at first and the long gambit is not.
- Run tests: sends `run { modelPath, suiteIds, toolRouter }`. Disabled with a reason while
  a fit test runs or no test is ticked. A note says a model other than the default is
  loaded for the run and the default is put back afterwards.
- While a run is in flight the pickers are locked and the row shows Cancel, a progress
  bar and where the run is (`loading the model`, `starting the tool router`, `warming up`,
  or `done/total · group · task`, led by the suite's name when several run and by
  `router off|on` when both states are tested), from `status` polled every second. A poll
  only changes the run row's values; nothing is rebuilt.
- When the run ends the state is read again: a refusal or failure shows in an error line,
  and each stored result of the picked model shows as a report (the router state it ran
  with, overall score, band, worst decile, a row per capability group naming the tasks
  that failed, coverage and when it ran).
- Download raw results: offered for the most recent run of this session only
  (`state.raw`), per suite and router state, saved as `<suiteId>[-router-<state>]-<ranAt>.json`.
- Coming back to the tab (`onShow`) re-reads the state, so models downloaded and tests run
  meanwhile show.

Every action goes through `api.invoke(action, payload)`
([ModelTestingActions](ModelTestingActions.md)); a report's group labels come from the
report itself, so the page mirrors no main-process table.

## Globals

Reads `window.LumaSetupExt`. Injects
`<link id="mt-css" href="/llm-ui/ext/model-testing/setup-ui.css">`, which is on tokens.css
per the [design system](../../ui/DesignSystem.md): shared `.luma-*` primitives, one primary
button, and a status colour only for a score below "usable".
