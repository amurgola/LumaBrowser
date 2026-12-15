# McpServerCard

`extensions/mcp-connector/ui/McpServerCard.js`

One configured server as a ResonantJs row template (`mcpServer`, with `mcpTool` for a discovered tool) and the
row it is drawn from. Registered on the [McpServersTab](McpServersTab.md) view.

## Members

- `McpServerCard.TEMPLATES`: `{ mcpServer, mcpTool }`. The card: name, status badge (`UiParts.badge`), the chips
  (`chip` template inside a `display: contents` wrapper, `.mcpc-chips` in `setup-ui.css`), the target line, the
  error line and the tool names (shown only when there are any), "No tools exposed." for a connected server
  without tools; Enable/Disable, Reconnect (disabled while the server is disabled), Edit, Remove, calling the
  view's `toggle`, `reconnect`, `edit`, `remove` handlers with the row.
- `McpServerCard.row(server)`: `{ key, id, server, name, enabled, toggleLabel, statusLabel, statusTone (STATUS_BADGE),
  chips (transport, plus "N tool(s)" when connected), target, error, tools: [{ key, name, description }], noTools }`.
- `McpServerCard.target(server)`: `command args...` for stdio, else the URL.
- `STATUS_LABEL`, `STATUS_BADGE`.
