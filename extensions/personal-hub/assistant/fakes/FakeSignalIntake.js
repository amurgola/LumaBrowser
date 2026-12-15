const ScriptedFake = require('./ScriptedFake');
const SignalReport = require('../models/SignalReport');
const SourceKind = require('../models/SourceKind');
const CheckStatus = require('../models/CheckStatus');
const SignalIntake = require('../signals/SignalIntake');
const AssistantEvents = require('../events/AssistantEvents');

class FakeSignalIntake extends ScriptedFake {
  static CHECK_REPORTER_PREFIX = 'check:';

  constructor({ reporters, intake, ...options }) {
    super(options);
    this._reporters = reporters;
    this._intake = intake;
    this.reports = [];
  }

  report({ token, report }) {
    return this._call('report', [{ token, report }], () => {
      const reporter = this._reporters.verify(token);
      if (!reporter) {
        const error = new Error('Unregistered reporter');
        error.code = SignalIntake.UNREGISTERED;
        throw error;
      }
      return this._accept({
        reporterId: reporter.id, sourceKind: reporter.sourceKind, contextId: reporter.contextId, system: reporter.system, ...report,
      });
    });
  }

  injectFromCheck(registration, result) {
    return this._call('injectFromCheck', [registration, result], () => {
      if (result.status !== CheckStatus.FAILING) return null;
      return this._accept({
        reporterId: `${FakeSignalIntake.CHECK_REPORTER_PREFIX}${registration.id}`, sourceKind: SourceKind.SCHEDULED_TASK,
        contextId: registration.contextId, system: registration.system, severityClaim: result.severityClaim || undefined,
        title: result.title, evidence: result.evidence, observedAt: result.ranAt,
      });
    });
  }

  _accept(fields) {
    const at = this._nowIso();
    const stored = SignalReport.from({ observedAt: at, ...fields, id: this._id('rep'), receivedAt: at });
    const item = this._intake.fromReport(stored);
    const report = stored.with({ itemId: item.id });
    this.reports.push(report);
    this._emit(AssistantEvents.SIGNAL_REPORTED, { report, item });
    return { report, item };
  }
}

module.exports = FakeSignalIntake;
