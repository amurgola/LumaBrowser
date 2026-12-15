# ToolListView

`extensions/tool-forge/ui/ToolListView.js`

The list view of [MyToolsTab](MyToolsTab.md) as ResonantJs markup over the tab's variables.

## Members

- `ToolListView.MARKUP`: the "My Tools" header with "Import tool...", the unencrypted-storage warning (while
  `!encryptionAvailable`), the notice (`listNotices`), and the empty line or the card list (`tools`).
- `ToolListView.TEMPLATES`: `toolCard`: label with the status chip, description, `net: <hosts | no network>`,
  "needs config" when required slots are missing, Edit / Export / Delete calling the view's `edit`, `exportTool`,
  `deleteTool` handlers with the row.
- `ToolListView.STATUS_CHIP`: the status chip (`luma-chip tf-status-<status>`), also in the edit view's title.
- `ToolListView.row(tool)`: `{ key, name, label, status, statusClass, description, netText, needsConfig }`.
- `ToolListView.status(status)`: `{ status, statusClass }`.
