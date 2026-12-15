# VaultLocation

`extensions/notes/vault/VaultLocation.js`

Where the vault is: the absolute folder in the extension setting `vaultFolder` (stored as `ext.notes.vaultFolder` in the settings database; there is no picker yet), else `Notes` in the app's userData (an isolated run's own data dir, since `LUMA_DATA_DIR` sets userData). Read once when the extension activates.

## Methods

- `constructor({ db, userDataDir })`; `folder()`; `userDataDir()` (static; the temp folder outside Electron).
- `SETTING`, `DEFAULT_NAME`.
