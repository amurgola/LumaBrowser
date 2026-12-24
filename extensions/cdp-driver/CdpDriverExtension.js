const AutomationServerExtension = require('../../core/shell/automation/AutomationServerExtension');
const CdpDriverSettings = require('./CdpDriverSettings');
const CdpServer = require('./CdpServer');
const mcpTools = require('./mcp-tools');

class CdpDriverExtension extends AutomationServerExtension {
  constructor() {
    super({ id: 'cdp-driver', Settings: CdpDriverSettings, mcpTools });
  }

  _createServer(options) {
    return new CdpServer(options);
  }

  _serverFields(server) {
    return { browserUuid: server ? server.browserUuid : null, targets: server ? server.activeTargets() : [] };
  }
}

module.exports = CdpDriverExtension;
