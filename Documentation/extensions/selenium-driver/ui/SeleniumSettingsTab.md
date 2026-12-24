# SeleniumSettingsTab

`extensions/selenium-driver/ui/SeleniumSettingsTab.js`

The Selenium Driver settings tab: [AutomationServerSettingsTab](../../ui-kit/ui/AutomationServerSettingsTab.md) with the
WebDriver server's words and a URL prefix field. The address line is `http://host:port<prefix>, N active session(s)`.
The host help says any address but 127.0.0.1 needs an API key from Settings > API & MCP, put in the URL as
`http://luma:<key>@host:port` or sent as `Authorization: Bearer` or `X-Api-Key`.

The entry `renderer.js` writes `window.__ext_selenium_driver` (`{ activate, deactivate }`).
