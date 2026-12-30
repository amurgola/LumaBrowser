# ClearOnExitStore

`core/browser-data/ClearOnExitStore.js`

A [SettingsValueStore](../database/SettingsValueStore.md) over the settings key `core.browsingData.clearOnExit`:
`{ kinds: ['history', ...], owed }`. `owed` is true from the start of a run (or the first tick) until that run's data
was cleared. A missing or malformed value reads as nothing ticked, nothing owed.

## Methods

- `new ClearOnExitStore(db)`, `read()`, `write({ kinds, owed })`.
