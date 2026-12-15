const CheckRegistration = require('../models/CheckRegistration');
const CheckResult = require('../models/CheckResult');
const CheckStatus = require('../models/CheckStatus');
const Check = require('./Check');

class CheckScheduler {
  static WORKSTREAM = 'I';
  static CONTRACT = ['register', 'tick', 'list'];
  static TIMEOUT_MS = 60000;
  static TICK_MS = 30000;
  static TIMED_OUT = Symbol('timed out');
  static SYSTEM_TIMERS = { setTimeout, clearTimeout, setInterval, clearInterval };
  static INVALID = 'INVALID';
  static MAX_NAME = 80;
  static MAX_SYSTEM = 120;

  constructor({
    registrations, intake, now = () => new Date(), catalog = null, timers = CheckScheduler.SYSTEM_TIMERS,
    timeoutMs = CheckScheduler.TIMEOUT_MS, tickMs = CheckScheduler.TICK_MS, onError = null, settings = null,
  }) {
    this._registrations = registrations;
    this._settings = settings;
    this._intake = intake;
    this._now = now;
    this._catalog = catalog;
    this._timers = timers;
    this._timeoutMs = timeoutMs;
    this._tickMs = tickMs;
    this._onError = onError || ((error) => console.error('personal-hub assistant: a check report was not filed:', error && error.message));
    this._checks = new Map();
    this._running = new Set();
    this._ticker = null;
  }

  register(check) {
    const existing = this._registrations.get(check.id);
    const identity = {
      id: check.id, name: check.name, contextId: check.contextId, system: check.system, intervalMs: check.intervalMs,
      enabled: !check.config || check.config.enabled !== false,
    };
    this._checks.set(check.id, check);
    return this._registrations.save(CheckRegistration.from({ ...(existing ? existing.toJSON() : {}), ...identity, ...CheckScheduler._rescheduled(existing, identity.intervalMs) }));
  }

  async tick(at) {
    const now = at ? new Date(at) : this._now();
    const results = [];
    for (const registration of this._due(now)) results.push(await this._runOne(registration, now));
    return results;
  }

  list() {
    return this._registrations.listAll();
  }

  load(entries) {
    const { checks, problems } = this._catalog.build(entries);
    const wanted = new Set(checks.map((check) => check.id));
    this._forgetAllBut(wanted);
    return { registrations: checks.map((check) => this.register(check)), problems };
  }

  kinds() {
    return this._catalog.kinds();
  }

  entries() {
    return this._settings.load().checks;
  }

  save(entry) {
    const entries = this.entries();
    const cleaned = this._cleanEntry(entry, entries);
    const { problems } = this._catalog.build([cleaned]);
    if (problems.length) throw CheckScheduler._refused(problems[0].reason);
    const known = entries.some((existing) => existing.id === cleaned.id);
    this._store(known ? entries.map((existing) => (existing.id === cleaned.id ? cleaned : existing)) : [...entries, cleaned]);
    return this._registrations.get(cleaned.id);
  }

  remove(id) {
    const entries = this.entries();
    const kept = entries.filter((entry) => entry.id !== id);
    if (kept.length === entries.length) return false;
    this._store(kept);
    return true;
  }

  start() {
    if (this._ticker) return;
    this._ticker = this._timers.setInterval(() => { this.tick().catch((error) => this._onError(error)); }, this._tickMs);
  }

  stop() {
    if (this._ticker) this._timers.clearInterval(this._ticker);
    this._ticker = null;
  }

  _store(entries) {
    this._settings.save({ ...this._settings.load().toJSON(), checks: entries });
    this.load(entries);
  }

  _cleanEntry(entry, entries) {
    const given = entry && typeof entry === 'object' ? entry : {};
    const name = String(given.name || '').trim();
    if (!name) throw CheckScheduler._refused('A check needs a name');
    if (name.length > CheckScheduler.MAX_NAME) throw CheckScheduler._refused(`A check's name is at most ${CheckScheduler.MAX_NAME} characters`);
    const id = given.id ? String(given.id) : CheckScheduler._newId(name, entries);
    const changed = entries.find((existing) => existing.id === id);
    const previous = changed && changed.type === given.type ? changed : {};
    const cleaned = {
      ...previous, type: String(given.type || ''), id, name, contextId: given.contextId || null,
      system: String(given.system || '').trim().slice(0, CheckScheduler.MAX_SYSTEM), intervalMs: CheckScheduler._interval(given.intervalMs),
      enabled: given.enabled !== false,
    };
    const kind = this._catalog.types().get(cleaned.type);
    for (const field of kind ? kind.FIELDS : []) {
      const value = given[field.key];
      if (value == null || String(value).trim() === '') delete cleaned[field.key];
      else cleaned[field.key] = typeof value === 'string' ? value.trim() : value;
    }
    return cleaned;
  }

  static _interval(intervalMs) {
    const interval = Number(intervalMs);
    return Number.isFinite(interval) && interval > 0 ? Math.round(interval) : Check.DEFAULT_INTERVAL_MS;
  }

  static _newId(name, entries) {
    const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'check';
    const taken = new Set(entries.map((entry) => entry.id));
    let id = base;
    for (let n = 2; taken.has(id); n += 1) id = `${base}-${n}`;
    return id;
  }

  static _rescheduled(existing, intervalMs) {
    if (!existing || existing.intervalMs === intervalMs) return {};
    return { nextRunAt: existing.lastRunAt ? new Date(new Date(existing.lastRunAt).getTime() + intervalMs).toISOString() : null };
  }

  static _refused(reason) {
    const error = new Error(reason);
    error.code = CheckScheduler.INVALID;
    return error;
  }

  _due(now) {
    return this._registrations.listDue(now.toISOString()).filter((registration) => this._checks.has(registration.id) && !this._running.has(registration.id));
  }

  async _runOne(registration, now) {
    const check = this._checks.get(registration.id);
    const result = await this._guardedRun(check, now);
    this._registrations.recordRun(registration.id, {
      status: result.status,
      error: result.error,
      ranAt: result.ranAt,
      nextRunAt: new Date(now.getTime() + check.intervalMs).toISOString(),
      failingSince: CheckScheduler._failingSince(registration, result),
    });
    this._report(registration, result);
    return result;
  }

  async _guardedRun(check, now) {
    const run = this._track(check.id, Promise.resolve().then(() => check.run({ now })));
    let timer = null;
    const timeout = new Promise((resolve) => { timer = this._timers.setTimeout(() => resolve(CheckScheduler.TIMED_OUT), this._timeoutMs); });
    try {
      const outcome = await Promise.race([run, timeout]);
      if (outcome === CheckScheduler.TIMED_OUT) return CheckScheduler._errorResult(check.id, now, `Timed out after ${Math.round(this._timeoutMs / 1000)} s`);
      return CheckScheduler._resultOf(check.id, now, outcome);
    } catch (error) {
      return CheckScheduler._errorResult(check.id, now, (error && error.message) || String(error));
    } finally {
      this._timers.clearTimeout(timer);
    }
  }

  _track(checkId, run) {
    this._running.add(checkId);
    const done = () => { this._running.delete(checkId); };
    run.then(done, done);
    return run;
  }

  _report(registration, result) {
    try {
      if (result.status === CheckStatus.FAILING) this._intake.injectFromCheck(registration, result);
      else if (result.status === CheckStatus.HEALTHY && registration.failingSince) this._intake.injectRecovery(registration, result);
    } catch (error) {
      this._onError(error);
    }
  }

  _forgetAllBut(wanted) {
    for (const registration of this._registrations.listAll()) {
      if (wanted.has(registration.id)) continue;
      this._registrations.delete(registration.id);
      this._checks.delete(registration.id);
    }
  }

  static _failingSince(registration, result) {
    if (result.status === CheckStatus.HEALTHY) return null;
    if (result.status === CheckStatus.FAILING) return registration.failingSince || result.ranAt;
    return registration.failingSince || null;
  }

  static _resultOf(checkId, now, outcome) {
    if (!outcome || typeof outcome !== 'object') return CheckScheduler._errorResult(checkId, now, 'The check gave no result');
    try {
      const plain = typeof outcome.toJSON === 'function' ? outcome.toJSON() : outcome;
      return CheckResult.from({ ...plain, checkId, ranAt: plain.ranAt || now });
    } catch (error) {
      return CheckScheduler._errorResult(checkId, now, `The check gave a broken result: ${error.message}`);
    }
  }

  static _errorResult(checkId, now, error) {
    return CheckResult.from({ checkId, status: CheckStatus.ERROR, error, ranAt: now });
  }
}

module.exports = CheckScheduler;
