const ScriptedFake = require('./ScriptedFake');
const CheckRegistration = require('../models/CheckRegistration');
const CheckResult = require('../models/CheckResult');
const CheckStatus = require('../models/CheckStatus');

class FakeCheckScheduler extends ScriptedFake {
  constructor({ intake = null, ...options } = {}) {
    super(options);
    this._intake = intake;
    this.registrations = new Map();
    this._checks = new Map();
  }

  register(check) {
    return this._call('register', [check], () => {
      const existing = this.registrations.get(check.id);
      const registration = CheckRegistration.from({
        ...(existing ? existing.toJSON() : {}), id: check.id, name: check.name, contextId: check.contextId, system: check.system, intervalMs: check.intervalMs,
      });
      this.registrations.set(check.id, registration);
      this._checks.set(check.id, check);
      return registration;
    });
  }

  async tick(at) {
    return this._call('tick', [at], async () => {
      const now = at ? new Date(at) : this._now();
      const results = [];
      for (const registration of this._due(now)) results.push(await this._runOne(registration, now));
      return results;
    });
  }

  list() {
    return this._call('list', [], () => [...this.registrations.values()]);
  }

  _due(now) {
    return [...this.registrations.values()].filter((registration) => registration.enabled && (!registration.nextRunAt || registration.nextRunAt <= now.toISOString()));
  }

  async _runOne(registration, now) {
    let result;
    try {
      result = await this._checks.get(registration.id).run({ now });
    } catch (error) {
      result = CheckResult.from({ checkId: registration.id, status: CheckStatus.ERROR, error: error.message, ranAt: now.toISOString() });
    }
    this.registrations.set(registration.id, registration.with({
      lastStatus: result.status, lastError: result.error, lastRunAt: now.toISOString(), nextRunAt: new Date(now.getTime() + registration.intervalMs).toISOString(),
    }));
    if (result.status === CheckStatus.FAILING && this._intake) this._intake.injectFromCheck(registration, result);
    return result;
  }
}

module.exports = FakeCheckScheduler;
