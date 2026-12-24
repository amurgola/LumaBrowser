# AutomationServerExtension

`core/shell/automation/AutomationServerExtension.js`

Base of an extension that runs a protocol server for automation clients. cdp-driver and selenium-driver extend it;
each brings its server, its settings class and its MCP tools.

## A subclass

- calls `super({ id, Settings, mcpTools })`: an [AutomationServerSettings](AutomationServerSettings.md) class and the
  [AutomationServerMcpTools](AutomationServerMcpTools.md) its `mcp-tools.js` exports;
- implements `_createServer(options, settings)`, with options `{ browser, apiSecurity, fallback, fallbackDefaults }`;
- may add `_addressFields(settings)` (in the replies of `start` and `status`) and `_serverFields(server)` (in `status`).

## Methods

- `activate(context)` reads settings from `context.db.getRawDb()`, builds the
  [LlmSelectorFallback](../../browser/llm-fallback/LlmSelectorFallback.md) service, registers the IPC handlers, binds
  the MCP tools, autostarts when `<namespace>.enabled` is true (a failed autostart is only logged), and resolves the
  API `{ start, stop, status, getSettings, setSettings }`. ApiSecurity comes from
  `context.sharedServices.apiSecurity` (null when absent).
- `deactivate()` stops the server (errors swallowed) and drops all state.
- `start()` -> `{ success: true, port, host, ...address }`, `{ success: true, already: true, port }` when running, or
  `{ success: false, error }` (never throws). A fresh server is built per start. A failure is logged
  (`<id>: start failed: <error>`) and kept as `lastError` until a start succeeds.
- `stop()` -> `{ success: true }` or `{ success: true, already: true }`.
- `status()` -> `{ running, port, host, ...address, sessions, ...server fields, lastError, settings }`.
- `getSettings()`, `setSettings(patch)` (writes, then returns the fresh settings).

## IPC

`ext.<id>.start`, `.stop`, `.status`, `.settings.get`, `.settings.set(patch)`, called by
[AutomationServerSettingsTab](../../../extensions/ui-kit/ui/AutomationServerSettingsTab.md).
