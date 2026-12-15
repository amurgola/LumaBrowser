# McpServerForm

`extensions/mcp-connector/ui/McpServerForm.js`

The add/edit form markup, bound to the [McpServersTab](McpServersTab.md) view's `form` draft, and the draft logic.

## Members

- `McpServerForm.TEMPLATE`: a `.luma-form` shown while `formOpen`; title, name, transport select (stdio, Streamable
  HTTP, SSE), the stdio group (command, args, working dir, env) and the HTTP group (URL, headers), each shown for
  its transport; Enabled; the error line; Cancel (`cancel` handler) and the submit button (`save` handler on
  submit) showing `saveLabel`, disabled while `saving`. Both groups stay drawn, so a transport switch keeps what
  was typed in either.
- `McpServerForm.draft(server | null)`: `{ id (null while adding), title ("Edit server" / "Add MCP server"), name,
  transport, enabled, command, args (joined), cwd, env, url, headers (KEY=value lines), error, saving, saveLabel }`.
- `McpServerForm.collect(draft)`: `{ patch }` (`name, transport, enabled` plus `command, args (raw string, the store
  tokenizes), env, cwd` or `url, headers`) or `{ error }`: "Name is required.", "A command is required for a stdio
  server.", "A URL is required.".
- `McpServerForm.saveLabel(server)`: "Save" for a record with an id, else "Add server".
