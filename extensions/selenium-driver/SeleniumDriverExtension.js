const AutomationServerExtension = require('../../core/shell/automation/AutomationServerExtension');
const SeleniumDriverSettings = require('./SeleniumDriverSettings');
const WebDriverServer = require('./WebDriverServer');
const mcpTools = require('./mcp-tools');

class SeleniumDriverExtension extends AutomationServerExtension {
  constructor() {
    super({ id: 'selenium-driver', Settings: SeleniumDriverSettings, mcpTools });
  }

  _createServer(options, settings) {
    return new WebDriverServer({ ...options, prefix: settings.prefix });
  }

  _addressFields(settings) {
    return { prefix: settings.prefix };
  }
}

module.exports = SeleniumDriverExtension;
