# AdblockFilterRows

`ui/shell/settings/general/AdblockFilterRows.js`

The two rows under "Block ads and trackers" in Privacy & permissions, shown while that switch is on:

- **Block cookie banners and other annoyances**: autosaves through [BoundSave](BoundSave.md). The switch is disabled
  and the help line says "Loading the lists..." while main loads them; it goes back when they could not be.
- **My filters**: the user's rules with a Save button. Next to it: "Saved.", or how many lines were not understood
  with those lines under it (the first 8, then "and N more"), or the error. The skipped lines show again whenever
  Settings opens. Rules typed but not saved are kept when Settings closes and opens.

It works on the protection view [GeneralSettings](GeneralSettings.md) makes over `#gsSecProtection`: `STATE`,
`TEMPLATES` and `handlers()` are its part of the view's variables, templates and handlers.

## Methods

- `handlers()`, `attach(view)`, `load()`.

## Globals

Reads `window.ipcBridge`: `core.adblocker.getFilterSettings`, `setBlockAnnoyances`, `setUserFilters`
([AdblockerIpcHandlers](../../../../core/adblocker/AdblockerIpcHandlers.md)).
