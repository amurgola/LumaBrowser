const crypto = require('crypto');
const RecordId = require('../../../../core/database/RecordId');
const SignalReporter = require('../models/SignalReporter');
const SourceKind = require('../models/SourceKind');

class ReporterRegistry {
  static WORKSTREAM = 'I';
  static CONTRACT = ['register', 'verify', 'revoke', 'list'];
  static ID_PREFIX = 'rep';
  static TOKEN_PREFIX = 'hubsig_';
  static TOKEN_BYTES = 24;
  static MAX_NAME = 80;
  static MAX_SYSTEM = 120;

  constructor({ reporters, now = () => new Date(), random = () => crypto.randomBytes(ReporterRegistry.TOKEN_BYTES).toString('hex') }) {
    this._reporters = reporters;
    this._now = now;
    this._random = random;
  }

  register({ name, sourceKind = SourceKind.SCHEDULED_TASK, contextId = null, system = '' } = {}) {
    const token = ReporterRegistry.TOKEN_PREFIX + this._random();
    const stored = this._reporters.insert({
      id: RecordId.create(ReporterRegistry.ID_PREFIX),
      name: ReporterRegistry._name(name),
      sourceKind: ReporterRegistry._machineKind(sourceKind),
      contextId: contextId || null,
      system: String(system || '').trim().slice(0, ReporterRegistry.MAX_SYSTEM),
      tokenHash: ReporterRegistry.hash(token),
      createdAt: this._now().toISOString(),
    });
    return { reporter: ReporterRegistry._withoutHash(stored), token };
  }

  verify(token) {
    if (typeof token !== 'string' || !token) return null;
    const reporter = this._reporters.liveByTokenHash(ReporterRegistry.hash(token));
    if (!reporter) return null;
    return ReporterRegistry._withoutHash(this._reporters.touch(reporter.id, this._now().toISOString()));
  }

  revoke(reporterId) {
    const reporter = this._reporters.get(reporterId);
    if (!reporter) return null;
    if (reporter.revokedAt) return ReporterRegistry._withoutHash(reporter);
    return ReporterRegistry._withoutHash(this._reporters.revoke(reporterId, this._now().toISOString()));
  }

  list() {
    return this._reporters.listAll().map((reporter) => ReporterRegistry._withoutHash(reporter));
  }

  static hash(token) {
    return crypto.createHash('sha256').update(String(token)).digest('hex');
  }

  static _name(name) {
    const clean = String(name || '').trim().slice(0, ReporterRegistry.MAX_NAME);
    if (!clean) throw new Error('A reporter needs a name.');
    return clean;
  }

  static _machineKind(sourceKind) {
    const kind = SourceKind.require(sourceKind || SourceKind.SCHEDULED_TASK, 'reporter sourceKind');
    if (kind === SourceKind.PERSON) throw new Error('A reporter is a machine source, not a person.');
    return kind;
  }

  static _withoutHash(reporter) {
    return reporter ? SignalReporter.from(reporter).with({ tokenHash: '' }) : null;
  }
}

module.exports = ReporterRegistry;
