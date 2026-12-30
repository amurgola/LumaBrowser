const TriggerSecrets = require('../../core/llm-server/chat/triggers/TriggerSecrets');
const SshConnectionStore = require('./SshConnectionStore');
const SshCredentials = require('./SshCredentials');
const SshHostKeys = require('./SshHostKeys');
const SshConnectionManager = require('./SshConnectionManager');
const SshService = require('./SshService');
const SshSetupActions = require('./SshSetupActions');

class SshExtension {
  constructor(overrides = {}) {
    this._overrides = overrides;
    this._manager = null;
    this._service = null;
  }

  async activate(context) {
    const secrets = await this._openSecrets(context);
    this._buildServices(context, secrets);
    this._registerSetupTab(context);
    return { getService: () => this._service };
  }

  async deactivate() {
    if (this._manager) this._manager.disconnectAll();
    this._manager = null;
    this._service = null;
  }

  getService() {
    return this._service;
  }

  async _openSecrets(context) {
    const secrets = this._overrides.secrets || new TriggerSecrets(context.db.getRawDb());
    await secrets.open();
    return secrets;
  }

  _buildServices(context, secrets) {
    const rawDb = context.db.getRawDb();
    const credentials = new SshCredentials(secrets);
    const hostKeys = new SshHostKeys(rawDb);
    this._manager = new SshConnectionManager({
      credentials,
      hostKeys,
      createClient: this._overrides.createClient,
      optionSeams: this._overrides.optionSeams,
      logger: context.logger || null,
    });
    this._service = new SshService({ store: new SshConnectionStore(rawDb), credentials, hostKeys, manager: this._manager });
  }

  _registerSetupTab(context) {
    if (!context.setupTab || typeof context.setupTab.onInvoke !== 'function') return;
    const actions = new SshSetupActions({ getService: () => this._service });
    context.setupTab.onInvoke((action, payload) => actions.invoke(action, payload));
  }
}

module.exports = SshExtension;
