# ModelTestingTab

`extensions/model-testing/ui/ModelTestingTab.js`

The "Model testing" Setup tab as one ResonantJs view: model picker, tool router picker, test ticks, the polled
run row, the error line and the stored reports. Behaviour is described in [setup-ui](../setup-ui.md).

## Members

- `ModelTestingTab.register(win)`: registers the tab with `win.LumaSetupExt` (logs and does nothing without
  it). `mount(el, api)` builds the view and loads the state; `onShow` re-reads it, except right after the mount.
- `new ModelTestingTab(el, api)`, `mount()`: injects `setup-ui.css` once (`#mt-css`), mounts the view and calls
  `refresh()`.
- `settled()`: a promise for the moment the pane shows every change made so far.
- `refresh()`: reads `state`; a failure shows "Failed to load model testing: ...". A run in flight decides the
  picked model and the tool router choice, otherwise each pick is kept (the model while it still exists, the
  router choice starting from the user's own setting). The `quick` suites are ticked the first time.
- `startRun()`: sends `run { modelPath, suiteIds, toolRouter }` for the picked model, ticked tests and router
  choice (`on`, `off` or `both`), shows the run row at once, then re-reads the state; a refusal or failure shows
  in the error line.
- `cancelRun()`, `downloadRaw(suiteId, toolRouter)`: `cancel`, and `raw` saved as
  `<suiteId>[-router-<state>]-<ranAt>.json` (an error shows in the error line and re-reads the state).
- Constants: `TAB_ID`, `CSS_ID`, `CSS_HREF`, `POLL_MS` (1000), `RAW_URL_TTL_MS`, `DEFAULT_MODEL_NOTE`,
  `ROUTER_LABELS`, `ROUTER_NOTE`, `ROUTER_DOWNLOAD_NOTE`, `MARKUP`, `SUITE`.

## Drawing

- The model `<select>` is `res="selectedPath" res-options="modelOptions"`, disabled while a run is in flight.
- The tool router `<select>` (`data-mt-router`) is `res="routerChoice" res-options="routerOptions"`, with the
  user's own setting marked `(your setting)`; the note under it (`routerNote`) adds the download sentence while
  the choice is not Off and the router model is not on disk.
- A suite's badge shows the picked model's score: one stored result as `82% usable`, two as
  `router off 92% · router on 61%`, toned by the lower one.
- The reports list has one card per stored result, so a suite with a grade for each router state shows two.
- Each test is a keyed row (`mtSuite`) whose tick is two-way bound; the start button's disabled state and
  title come from `startBlocked` (a fit test running, or no test ticked).
- The run row's Cancel, progress bar (`UiParts.progress` with an indeterminate state while loading or warming
  up) and Run tests button sit in `.mt-run-slot` wrappers (`display: contents` in `setup-ui.css`) so the flex
  row lays out as before.
- A poll only sets the run values (`progressPercent`, `whereText`, ...), so the rest of the pane is untouched.
