const ScriptedFake = require('./ScriptedFake');
const CheckResult = require('../models/CheckResult');
const CheckStatus = require('../models/CheckStatus');

class FakeCheck extends ScriptedFake {
  constructor({ id = 'fake-check', name = 'Fake check', contextId = null, system = '', intervalMs = 300000, ...options } = {}) {
    super(options);
    this._identity = { id, name, contextId, system, intervalMs };
  }

  get id() { return this._identity.id; }

  get name() { return this._identity.name; }

  get contextId() { return this._identity.contextId; }

  get system() { return this._identity.system; }

  get intervalMs() { return this._identity.intervalMs; }

  async run(options = {}) {
    const at = options.now ? new Date(options.now).toISOString() : this._nowIso();
    const result = await this._call('run', [options], () => ({ status: CheckStatus.HEALTHY }));
    return CheckResult.from({ checkId: this.id, ranAt: at, ...result });
  }
}

module.exports = FakeCheck;
