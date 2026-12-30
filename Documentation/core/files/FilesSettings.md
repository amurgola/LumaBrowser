# FilesSettings

`core/files/FilesSettings.js`

The user's files settings over the settings store.

- `core.files.agentAccess` (default **false**): whether AI may look at the files on this computer.
  [FilesMcpTools](FilesMcpTools.md) reads it on every call; the switch is
  [FilesAgentSwitch](../../ui/shell/settings/general/FilesAgentSwitch.md).
- `core.files.showHidden` (default false) and `core.files.sort` (`{ by, descending }`, by `name`, `modified`, `size` or
  `kind`; default by name): how the files page shows a folder, kept so every files tab opens the same way.

## Methods

- `new FilesSettings({ db })`.
- `view()` -> `{ agentAccess, showHidden, sort }`, `agentAccess()`, `sort()`.
- `update(patch)` -> `{ success, ...view }`; a sort by an unknown column is ignored.
