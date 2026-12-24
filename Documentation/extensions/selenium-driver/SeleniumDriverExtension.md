# SeleniumDriverExtension

`extensions/selenium-driver/SeleniumDriverExtension.js`

The selenium-driver lifecycle. It owns at most one [WebDriverServer](WebDriverServer.md),
the saved settings ([SeleniumDriverSettings](SeleniumDriverSettings.md)) and the LLM
selector fallback service ([LlmSelectorFallback](../../core/browser/llm-fallback/LlmSelectorFallback.md)). Selenium
clients connect with `RemoteWebDriver('http://127.0.0.1:9515' + prefix)`.

## Methods

The lifecycle, IPC channels and API are [AutomationServerExtension](../../core/shell/automation/AutomationServerExtension.md)'s.
`start()` and `status()` add `prefix`.

## Entry files

- `manifest.js`: id `selenium-driver`, load priority 80; requires `core:browser`,
  `core:database`; optional `core:llm-service` (slot `fallback`); settings tab
  `selenium-driver`; `routes` at `/api/selenium`; `mcpTools`;
  `renderer.js` (module entry setting `window.__ext_selenium_driver` over
  [ui/SeleniumSettingsTab](ui/SeleniumSettingsTab.md)).
- `main.js`: `{ activate, deactivate }` delegating to one SeleniumDriverExtension.
- `mcp-tools.js`: an [AutomationServerMcpTools](../../core/shell/automation/AutomationServerMcpTools.md) with this
  server's descriptions.
- `routes.js`: [AutomationServerRoutes](../../core/shell/automation/AutomationServerRoutes.md). They manage the server;
  the protocol runs on its own port.

## Security

The server binds to `selenium.host` (default `127.0.0.1`). It can run script and raw
CDP commands in any listed tab, including user tabs. Bound to a loopback name it needs
no key and refuses foreign Host and cross-site Origin headers. Bound to anything else
(`0.0.0.0`, a LAN address) it will not start until an API key exists in
Settings > API & MCP, and then every request must carry a valid key, for example as
`http://luma:<key>@host:port` ([ExposedServerKeyGuard](../../core/shared/net/ExposedServerKeyGuard.md)).
The error reaches the settings tab, the `/api/selenium/start` reply and the log.
