# UpdateControls

`core/shell/ui/settings/UpdateControls.js` (ES module)

Settings > About > Updates: the auto-check switch, Check now, the live status line and progress, Restart and install.

## Methods

- `UpdateControls.describe(state, detail)` -> `{ text, dot, progress, install }`
  for `checking`, `up-to-date`, `available`, `downloading` (`detail.percent`),
  `downloaded`, `error`, `docker`, anything else (detail as text).
- `UpdateControls.INITIAL_STATE`: the variables the Updates rows in index.html
  read (`autoCheck`, `checkBusy`, `updateShown`, `updateText`, `updateDot`,
  `progressShown`, `progress`, `installShown`).
- `new UpdateControls(hooks)`, `handlers()` (`autoCheckChanged`, `checkNow`,
  `installUpdate` for the About view), `wire(view)` (reads the saved switch
  value and listens for status events; needs `window.electronAPI`),
  `setState(state, detail)` (`idle` hides the row; Check now is disabled while
  checking, available or downloading). The switch saves through
  `BoundSave` (`ui/shell/settings/general/BoundSave.js`): the Saved tick on
  success, the old value back on failure. Install confirms, then
  `core.app.installUpdate`.

## Globals

Reads `window.electronAPI` (getAutoCheckUpdates, setAutoCheckUpdates, checkForUpdates, onUpdateStatus), `window.ipcBridge.invoke`.
