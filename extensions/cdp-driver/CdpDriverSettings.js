const AutomationServerSettings = require('../../core/shell/automation/AutomationServerSettings');

class CdpDriverSettings extends AutomationServerSettings {
  static NAMESPACE = 'cdp';
  static DEFAULT_PORT = 9222;
}

module.exports = CdpDriverSettings;
