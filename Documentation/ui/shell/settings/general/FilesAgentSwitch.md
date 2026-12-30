# FilesAgentSwitch

`ui/shell/settings/general/FilesAgentSwitch.js`

The Settings switch "Let AI look at files on this computer" (`#gsFilesAgent`, Editors & agents, Files): whether the
`files_*` tools ([FilesMcpTools](../../../../core/files/FilesMcpTools.md)) answer this computer's own chats and AI tools
connected through MCP. Off by default. Built, installed and loaded by [GeneralSettings](GeneralSettings.md).

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) over the row `#gsFilesAgentRow` in
`index.html`: the box is bound two-way to `agentAccess` and saves through [BoundSave](BoundSave.md), which puts it back
when the save fails.

## Methods

- `new FilesAgentSwitch({ feedback })`.
- `install()` mounts the view on the row; `load()` reads the setting (the switch keeps its state when the call fails).
- `settled()`: a promise for the moment the row shows every change made so far.

## Globals

Uses `window.ipcBridge` (`core.files.settings`, `core.files.setSettings`).
