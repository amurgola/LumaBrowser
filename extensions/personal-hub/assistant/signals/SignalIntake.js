const RecordId = require('../../../../core/database/RecordId');
const SignalReport = require('../models/SignalReport');
const SourceKind = require('../models/SourceKind');
const Severity = require('../models/Severity');
const CheckStatus = require('../models/CheckStatus');
const Evidence = require('../models/Evidence');
const EvidenceKind = require('../models/EvidenceKind');
const AssistantEvents = require('../events/AssistantEvents');
const ReportValidator = require('./ReportValidator');
const TextTemplate = require('./TextTemplate');

class SignalIntake {
  static WORKSTREAM = 'I';
  static CONTRACT = ['report', 'injectFromCheck'];
  static UNREGISTERED = 'UNREGISTERED';
  static ID_PREFIX = 'srep';
  static CHECK_REPORTER_PREFIX = 'check:';
  static REPEAT_WINDOW_MS = 30 * 60 * 1000;
  static WITHIN_WINDOW = 'window';
  static WHILE_FAILING = 'failing';
  static NEVER = 'never';

  constructor({ reporters, reports, intake, bus, now = () => new Date() }) {
    this._reporters = reporters;
    this._reports = reports;
    this._intake = intake;
    this._bus = bus;
    this._now = now;
    this._lastRejection = null;
  }

  report({ token, report } = {}) {
    const reporter = this._reporters.verify(token);
    if (!reporter) this._reject();
    const fields = ReportValidator.clean(report, reporter, this._now());
    return this._accept(fields, { senderName: reporter.name, repeats: SignalIntake.WITHIN_WINDOW });
  }

  injectFromCheck(registration, result) {
    if (!result || result.status !== CheckStatus.FAILING) return null;
    return this._accept({
      reporterId: SignalIntake.checkReporterId(registration.id),
      sourceKind: SourceKind.SCHEDULED_TASK,
      contextId: registration.contextId || null,
      system: registration.system || '',
      severityClaim: result.severityClaim || Severity.SUSPECTED_OUTAGE,
      title: String(result.title || `${SignalIntake._checkName(registration)} is failing`).slice(0, ReportValidator.MAX_TITLE),
      evidence: ReportValidator.trimEvidence(result.evidence),
      observedAt: result.ranAt,
    }, { senderName: SignalIntake._checkName(registration), repeats: registration.failingSince ? SignalIntake.WHILE_FAILING : SignalIntake.NEVER });
  }

  injectRecovery(registration, result) {
    const name = SignalIntake._checkName(registration);
    return this._accept({
      reporterId: SignalIntake.checkReporterId(registration.id),
      sourceKind: SourceKind.SCHEDULED_TASK,
      contextId: registration.contextId || null,
      system: registration.system || '',
      severityClaim: Severity.INFORMATIONAL,
      title: `${name} recovered`,
      evidence: [Evidence.from({ kind: EvidenceKind.REPORT, source: name, text: `Healthy again after failing since ${registration.failingSince}`, at: result.ranAt })],
      observedAt: result.ranAt,
    }, { senderName: name, repeats: SignalIntake.NEVER });
  }

  lastRejection() {
    return this._lastRejection;
  }

  static checkReporterId(checkId) {
    return SignalIntake.CHECK_REPORTER_PREFIX + checkId;
  }

  _reject() {
    this._lastRejection = { at: this._now().toISOString() };
    const error = new Error('Unregistered or revoked reporter token');
    error.code = SignalIntake.UNREGISTERED;
    throw error;
  }

  _accept(fields, { senderName = '', repeats = SignalIntake.NEVER } = {}) {
    const earlier = repeats === SignalIntake.NEVER ? null : this._repeatOf(fields, repeats);
    return earlier ? this._refresh(earlier, fields) : this._store(fields, senderName);
  }

  _store(fields, senderName) {
    const at = this._now().toISOString();
    const stored = this._reports.insert(SignalReport.from({ ...fields, id: RecordId.create(SignalIntake.ID_PREFIX), receivedAt: at, lastReceivedAt: at }));
    const item = this._intake.fromReport(stored, { senderName });
    const report = this._reports.linkItem(stored.id, item.id);
    this._bus.emit(AssistantEvents.SIGNAL_REPORTED, { report, item });
    return { report, item, repeated: false };
  }

  _refresh(earlier, fields) {
    const report = this._reports.update(earlier.id, {
      evidence: fields.evidence.length ? fields.evidence : earlier.evidence,
      observedAt: fields.observedAt,
      lastReceivedAt: this._now().toISOString(),
      repeats: earlier.repeats + 1,
    });
    const item = this._intake.refreshFromReport(report) || this._intake.get(report.itemId);
    this._bus.emit(AssistantEvents.SIGNAL_REPORTED, { report, item, repeated: true });
    return { report, item, repeated: true };
  }

  _repeatOf(fields, repeats) {
    const since = repeats === SignalIntake.WHILE_FAILING ? null : new Date(this._now().getTime() - SignalIntake.REPEAT_WINDOW_MS).toISOString();
    const template = TextTemplate.of(fields.title);
    for (const earlier of this._reports.latestAbout(fields.reporterId, fields.system, since)) {
      if (earlier.severityClaim === Severity.INFORMATIONAL && fields.severityClaim !== Severity.INFORMATIONAL) return null;
      if (earlier.itemId && TextTemplate.of(earlier.title) === template && Severity.rank(fields.severityClaim) >= Severity.rank(earlier.severityClaim)) return earlier;
    }
    return null;
  }

  static _checkName(registration) {
    return registration.name || registration.id;
  }
}

module.exports = SignalIntake;
