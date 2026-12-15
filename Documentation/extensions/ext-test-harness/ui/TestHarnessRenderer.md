# TestHarnessRenderer

`extensions/ext-test-harness/ui/TestHarnessRenderer.js`

The Test Harness UI in the main window: the bottom-bar panel (discovered tests
with Run buttons, run history with expandable detail and Copy as MD) and the
settings tab (runner model, clear history). The shell registers the manifest's
`panel.html` (bottom bar) and `settings.html` before `activate()`.

## Methods

- `activate(context)`: takes `context.ipcBridge` and
  `context.containers.panelContainer` / `settingsContainer`, mounts a
  `ResonantView` (no markup of its own) on each: the bottom bar binds
  `countText`, `statusText`, `expanded` and the `tests` and `runs` lists (rows
  from [TestListView](TestListView.md) and [RunListView](RunListView.md)), the
  settings view binds its Clear button and the runner model select (its variables from
  `RunnerModelPicker.initialState()`, its change through the `saveModel` handler), sets the settings tab's `onActivate` (through
  `context.slotManager.setCallback`) to repopulate the
  [RunnerModelPicker](RunnerModelPicker.md), loads tests and runs, and polls
  `getTestRuns` every 3 s while any run is `running`. A second activate first
  deactivates.
- `deactivate()`: stops polling and drops the containers and lists.

Behaviour: the bar summary toggles the expanded area (`res-display`) and the
caret's `expanded` class, reloading on expand; the Refresh button reloads
without toggling. The count reads `N test(s)`, the status `N running...`.
Run (the button's entry in its row) shows `Starting...`, disabled, then `Running...` and reloads runs; a refusal or throw
alerts `Failed to start test: <error>` / `Failed to start test.` (via
Dialogs); the label resets after 2 s. A run row click opens its detail
(`getTestRunDetail`), a second click closes it; clicks inside the detail stop
there. Runs are keyed rows, so a poll keeps every row's element: an open
detail keeps its scroll and its open Conversation Log fold. Copy as MD shows `...`, then `Copied!`, `No data` or `Error` for
1.5 s; it copies through `window.electronAPI.copyToClipboard` when present,
else `Clipboard.copyText`; the button is disabled meanwhile. Both Clear buttons confirm
`Delete all test run history?` before `clearAllRuns`.

## IPC

`ext.ext-test-harness.discoverTests`, `getTestRuns(20, 0)`,
`runTest(testId, variantId?)`, `getTestRunDetail(runId)`, `clearAllRuns`
(see [TestHarnessIpcHandlers](../TestHarnessIpcHandlers.md)).

## Globals

Reads `window.electronAPI.copyToClipboard`, `window.LumaModal` (through
Dialogs) and `window.llmSlotAPI` (through RunnerModelPicker). The entry
`renderer.js` writes `window.__ext_ext_test_harness` (`{ activate, deactivate }`).
