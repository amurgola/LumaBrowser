# RestartNotes

`ui/shell/settings/general/RestartNotes.js`

"Restart required" notes carry a "Restart now" action (confirm, then `core.settings.relaunch`). The notes and their buttons are markup in `index.html`, inside the API server section (`#gsSecApiServer`), so they are part of the API server view [GeneralSettings](GeneralSettings.md) makes there: `STATE` is this part's variables (`portRestart`, `apiRestart`, `mcpRestart`, each bound to its note's `visible` class with `res-style`) and `handlers()` gives `relaunch`, which each note's button names with `res-onclick`.

## Methods

- `handlers()`, `attach(view)`.
- `show(name)`: shows one note (`'portRestart'`, `'apiRestart'`, `'mcpRestart'`).
- `hideAll()`: hides every note; GeneralSettings calls it each time Settings opens.

## Globals

Reads `window.ipcBridge.invoke`.
