# AutomationServerMcpTools

`core/shell/automation/AutomationServerMcpTools.js`

The three lifecycle tools of an automation server: `<prefix>_status`, `<prefix>_start`, `<prefix>_stop`, all with an
empty input schema. An extension's `mcp-tools.js` exports one instance.

- `new AutomationServerMcpTools({ prefix, extensionId, descriptions: { status, start, stop } })`.
- `tools`: the definitions. `handler`: null until `bind(api)`, then `async (toolName)` answering the API's result as
  pretty JSON text; an unknown tool throws `Unknown <extensionId> tool: <name>`.
