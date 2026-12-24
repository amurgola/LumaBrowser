const AutomationServerSettings = require('../../core/shell/automation/AutomationServerSettings');

class SeleniumDriverSettings extends AutomationServerSettings {
  static NAMESPACE = 'selenium';
  static DEFAULT_PORT = 9515;

  read() {
    return { ...super.read(), prefix: this._get('prefix', '') };
  }

  write(patch) {
    super.write(patch);
    if (patch.prefix !== undefined) this._set('prefix', String(patch.prefix || ''));
  }
}

module.exports = SeleniumDriverSettings;
