# TerminalServices

`app/services/TerminalServices.js`

Builds the terminal subsystem into `ctx.services`: `terminalProfiles`
([TerminalProfileRegistry](../../core/terminal/shells/TerminalProfileRegistry.md)), `terminalSettings`,
`terminalService` (also published as `global.__lumaTerminal`) and `terminalViewers`. The host process is not started
here; it starts with the first terminal. Shell integration files go under `<userData>/terminal/shell-integration`.

## Methods

- `new TerminalServices(ctx)`, `build()` -> the terminal service.

The service is given a `TerminalTabContext` over the tab manager and a
[TerminalWorkspace](../../core/terminal/workspace/TerminalWorkspace.md) under `<userData>/terminal/workspaces`, which
reads the MCP entry (`McpServerEntry.build`, no API key) and the tool list (`mcpAggregator.getAllTools()`) when a
terminal opens, because the gateway is built after this.
