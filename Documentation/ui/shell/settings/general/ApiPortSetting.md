# ApiPortSetting

`ui/shell/settings/general/ApiPortSetting.js`

The local API port with its live URL and Copy button (its bound label `copyLabel` flashes through [CopyButton](../CopyButton.md)`.flash`); rejected ports revert.
While the gateway should be up but is not (its port is held by another
program), the row's `#gsApiStatus` line says "Not running: port N is in use by
<holder>" (holder from [PortConflict](../../../../app/ready/PortConflict.md)
when known) and offers a "Use port N+1" button that saves that port and shows
the restart note.

It works on the API server view [GeneralSettings](GeneralSettings.md) makes over `#gsSecApiServer`: `STATE` is
its part of the view's variables (`port` bound two-way to the field, `url`, `portProblem`, `suggestedPort`,
`suggestedLabel`) and `handlers()` its part of the handlers (`typePort`, `savePort`, `useSuggestedPort`,
`copyUrl`). A rejected port puts the saved one back in the field and the URL; an accepted one shows the port's
note through the [RestartNotes](RestartNotes.md) part it is given (`new ApiPortSetting({ feedback, restartNotes })`).

## Methods

- `handlers()`, `attach(view)`, `load()`, `updateDisplay()`, `savedPort`; `ApiPortSetting.urlFor(port)`.
- `renderStatus(status)`: writes the status line from
  `electronAPI.getApiStatus()`; `ApiPortSetting.problem(status)` is the pure
  `{ text, suggestedPort } | null` behind it (null when listening, disabled or
  unknown).

## Globals

Reads `window.electronAPI.getApiPort`, `setApiPort`, `getApiStatus`.
