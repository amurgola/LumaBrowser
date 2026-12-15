# McpServersTab

`extensions/mcp-connector/ui/McpServersTab.js`

The "MCP Servers" tab: configured external MCP servers with live status and discovered tools, and an add/edit form,
drawn as one [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md). State: `loadError`,
`formOpen`, `form` (the [McpServerForm](McpServerForm.md) draft), `servers` (rows from
[McpServerCard](McpServerCard.md)`.row`, keyed by id, so a refresh keeps each card's element).

## Methods

- `new McpServersTab(el, api)`, `mount()`: injects `<link id="mcpc-css">`, mounts the view, refreshes.
- `settled()`: a promise for the moment the pane shows every change.
- `refresh()`: `list`; a failure shows only "Failed to load servers: <message>".
- `openForm(server | null)`, `closeForm()`.
- `toggleServer(id, enabled)`, `reconnect(id)`, `deleteServer(id, name)` (confirmed): refresh after; a failure
  alerts "Failed: ", "Reconnect failed: " or "Delete failed: " plus the message.
- `saveForm(draft)`: `McpServerForm.collect`; an error shows in the form; "Connecting..." and a disabled button
  while saving; `update` for a draft with an id, else `create`; a failure shows inline and restores the button.

The empty sentence shows while there is no server and the form is closed.
