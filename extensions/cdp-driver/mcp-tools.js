const AutomationServerMcpTools = require('../../core/shell/automation/AutomationServerMcpTools');

module.exports = new AutomationServerMcpTools({
  prefix: 'cdp_driver',
  extensionId: 'cdp-driver',
  descriptions: {
    status: 'Report whether the CDP WebSocket server is running, on which host/port, and with how many active sessions/targets. Any CDP client (Puppeteer, Playwright via connectOverCDP, chrome-remote-interface, Playwright MCP) connects to this endpoint.',
    start: 'Start the CDP WebSocket server. Once running, connect from Puppeteer via `puppeteer.connect({ browserURL: "http://host:port" })`, from Playwright via `chromium.connectOverCDP("http://host:port")`, or from any other CDP client (default 127.0.0.1:9222).',
    stop: 'Stop the CDP server, close all automation-owned tabs, and release all active sessions.',
  },
});
