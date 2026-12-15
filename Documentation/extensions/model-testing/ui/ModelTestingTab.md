# ModelTestingTab

`extensions/model-testing/ui/ModelTestingTab.js`

The "Model testing" Setup tab as one ResonantJs view: model picker, test ticks, the polled run row, the error
line and the stored reports. Behaviour is described in [setup-ui](../setup-ui.md).

## Members

- `ModelTestingTab.register(win)`: registers the tab with `win.LumaSetupExt` (logs and does nothing without
  it). `mount(el, api)` builds the view and loads the state; `onShow` re-reads it, except right after the mount.
- `new ModelTestingTab(el, api)`, `mount()`: injects `setup-ui.css` once (`#mt-css`), mounts the view and calls
  `refresh()`.
- `settled()`: a promise for the moment the pane shows every change made so far.
- `refresh()`: reads `state`; a failure shows "Failed to load model testing: ...". A run in flight decides the
  picked model, otherwise the pick is kept while that model still exists.
- `startRun()`: sends `run { modelPath, suiteIds }` for the picked model and ticked tests, shows the run row at
  once, then re-reads the state; a refusal or failure shows in the error line.
- `cancelRun()`, `downloadRaw(suiteId)`: `cancel`, and `raw` saved as `<suiteId>-<ranAt>.json` (an error shows
  in the error line and re-reads the state).
- Constants: `TAB_ID`, `CSS_ID`, `CSS_HREF`, `POLL_MS` (1000), `RAW_URL_TTL_MS`, `DEFAULT_MODEL_NOTE`, `MARKUP`,
  `SUITE`.

## Drawing

- The model `<select>` is `res="selectedPath" res-options="modelOptions"`, disabled while a run is in flight.
- Each test is a keyed row (`mtSuite`) whose tick is two-way bound; the start button's disabled state and
  title come from `startBlocked` (a fit test running, or no test ticked).
- The run row's Cancel, progress bar (`UiParts.progress` with an indeterminate state while loading or warming
  up) and Run tests button sit in `.mt-run-slot` wrappers (`display: contents` in `setup-ui.css`) so the flex
  row lays out as before.
- A poll only sets the run values (`progressPercent`, `whereText`, ...), so the rest of the pane is untouched.
