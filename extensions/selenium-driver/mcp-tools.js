const AutomationServerMcpTools = require('../../core/shell/automation/AutomationServerMcpTools');

module.exports = new AutomationServerMcpTools({
  prefix: 'selenium_driver',
  extensionId: 'selenium-driver',
  descriptions: {
    status: 'Report whether the W3C WebDriver-compatible HTTP server is running, on which host/port, and with how many active Selenium sessions.',
    start: 'Start the W3C WebDriver HTTP server. Selenium clients can then connect to http://host:port (default 127.0.0.1:9515). Returns the bound port and URL prefix.',
    stop: 'Stop the WebDriver HTTP server and release all active Selenium sessions.',
  },
});
