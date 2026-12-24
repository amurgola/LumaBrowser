# CdpSettingsTab

`extensions/cdp-driver/ui/CdpSettingsTab.js`

The CDP Driver settings tab: [AutomationServerSettingsTab](../../ui-kit/ui/AutomationServerSettingsTab.md) with the CDP
server's words. The address line is `http://host:port, N session(s), N target(s)`. The host help says any address but
127.0.0.1 needs an API key from Settings > API & MCP, sent as `Authorization: Bearer`, `X-Api-Key` or `?token=<key>`.

The entry `renderer.js` writes `window.__ext_cdp_driver` (`{ activate, deactivate }`).
