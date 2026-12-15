const crypto = require('crypto');
const ScriptedFake = require('./ScriptedFake');
const SignalReporter = require('../models/SignalReporter');

class FakeReporterRegistry extends ScriptedFake {
  constructor(options = {}) {
    super(options);
    this.reporters = new Map();
  }

  register(fields) {
    return this._call('register', [fields], () => {
      const token = this._id('token');
      const reporter = SignalReporter.from({ ...fields, id: this._id('reporter'), tokenHash: FakeReporterRegistry.hash(token), createdAt: this._nowIso() });
      this.reporters.set(reporter.id, reporter);
      return { reporter, token };
    });
  }

  verify(token) {
    return this._call('verify', [token], () => {
      const hash = FakeReporterRegistry.hash(token || '');
      const found = [...this.reporters.values()].find((reporter) => reporter.tokenHash === hash && !reporter.revokedAt);
      if (!found) return null;
      const seen = found.with({ lastSeenAt: this._nowIso() });
      this.reporters.set(seen.id, seen);
      return seen;
    });
  }

  revoke(reporterId) {
    return this._call('revoke', [reporterId], () => {
      const reporter = this.reporters.get(reporterId);
      if (!reporter) return null;
      const revoked = reporter.with({ revokedAt: this._nowIso() });
      this.reporters.set(reporterId, revoked);
      return revoked;
    });
  }

  list() {
    return this._call('list', [], () => [...this.reporters.values()]);
  }

  static hash(token) {
    return crypto.createHash('sha256').update(String(token)).digest('hex');
  }
}

module.exports = FakeReporterRegistry;
