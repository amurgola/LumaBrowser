# CdpDriverExtension

`extensions/cdp-driver/CdpDriverExtension.js`

The cdp-driver lifecycle. It owns at most one [CdpServer](CdpServer.md), the saved
settings ([CdpDriverSettings](CdpDriverSettings.md)) and the LLM selector fallback
service ([LlmSelectorFallback](../../core/browser/llm-fallback/LlmSelectorFallback.md)).

Any CDP client attaches to the running server: `puppeteer.connect({ browserURL:
'http://127.0.0.1:9222' })`, `chromium.connectOverCDP('http://127.0.0.1:9222')`,
`CDP({ host, port })` (chrome-remote-interface), or Playwright MCP's `--cdp-endpoint`.

## Methods

The lifecycle, IPC channels and API are [AutomationServerExtension](../../core/shell/automation/AutomationServerExtension.md)'s.
`status()` adds `browserUuid` and `targets`.

## Entry files

The loader and extension editor find these by name; each is thin.

- `manifest.js`: id `cdp-driver`, load priority 80; requires `core:browser` and
  `core:database`; optional `core:llm-service` (slot `fallback`); settings tab
  `cdp-driver`; `routes` at `/api/cdp`;
  `mcpTools`; `renderer.js` (module entry setting `window.__ext_cdp_driver` over
  [ui/CdpSettingsTab](ui/CdpSettingsTab.md)).
- `main.js`: `{ activate, deactivate }` delegating to one CdpDriverExtension.
- `mcp-tools.js`: an [AutomationServerMcpTools](../../core/shell/automation/AutomationServerMcpTools.md) with this
  server's descriptions.
- `routes.js`: [AutomationServerRoutes](../../core/shell/automation/AutomationServerRoutes.md). They manage the server;
  the protocol runs on its own port.

## Security

The server binds to `cdp.host` (default `127.0.0.1`). Bound to a loopback name it
needs no key and refuses foreign Host and cross-site Origin headers. Bound to anything
else (`0.0.0.0`, a LAN address) it will not start until an API key exists in
Settings > API & MCP, and then every request and upgrade must carry a valid key
([ExposedServerKeyGuard](../../core/shared/net/ExposedServerKeyGuard.md)). The error
reaches the settings tab, the `/api/cdp/start` reply and the log.
