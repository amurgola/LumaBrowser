const Severity = require('../models/Severity');
const SourceKind = require('../models/SourceKind');
const EvidenceKind = require('../models/EvidenceKind');

class SignalReportTool {
  static NAME = 'hub_report_signal';
  static REPORT_FIELDS = ['sourceKind', 'contextId', 'system', 'severityClaim', 'title', 'evidence', 'counts', 'observedAt'];
  static DEFINITION = {
    name: SignalReportTool.NAME,
    description: 'Report a failure (or a recovery) you found in a system into the user\'s Hub, as a machine signal with evidence, so the user learns of it before anyone writes about it. Needs the reporter token the user created for you in the Hub settings (Machine signals). Report what you saw, not a guess: the title names the failure, the evidence carries the error text, counts and links. Reporting the same failure again only refreshes its evidence.',
    mutating: true,
    inputSchema: {
      type: 'object',
      properties: {
        token: { type: 'string', description: 'The reporter token from the Hub settings' },
        title: { type: 'string', description: 'What is failing, in a few words, the same each time for the same failure ("Checkout API returns errors")' },
        severityClaim: { type: 'string', enum: Severity.ALL, description: 'How bad it is: ConfirmedOutage when it is down for everyone, SuspectedOutage when it may be, Degraded when slow or partly broken, Informational for a recovery' },
        system: { type: 'string', description: 'The system it is about (defaults to the reporter\'s)' },
        contextId: { type: 'string', description: 'The Hub context it belongs to (defaults to the reporter\'s)' },
        sourceKind: { type: 'string', enum: SourceKind.ALL.filter((kind) => kind !== SourceKind.PERSON), description: 'Defaults to the reporter\'s kind' },
        evidence: {
          type: 'array',
          description: 'At most 20 pieces of evidence',
          items: { type: 'object', properties: { text: { type: 'string' }, url: { type: 'string' }, kind: { type: 'string', enum: EvidenceKind.ALL }, at: { type: 'string' } } },
        },
        counts: { type: 'object', description: 'Numbers that matter, by name ({ "errors in the last hour": 42 })' },
        observedAt: { type: 'string', description: 'When it was seen (ISO time; defaults to now)' },
      },
      required: ['token', 'title'],
    },
  };

  constructor({ intake }) {
    this._intake = intake;
  }

  handle(args = {}) {
    try {
      const { report, item, repeated } = this._intake.report({ token: args.token, report: SignalReportTool._reportOf(args) });
      return { success: true, reportId: report.id, itemId: item ? item.id : null, repeated };
    } catch (error) {
      return { success: false, error: (error && error.message) || String(error), code: (error && error.code) || null };
    }
  }

  static _reportOf(args) {
    const report = {};
    for (const field of SignalReportTool.REPORT_FIELDS) if (args[field] !== undefined) report[field] = args[field];
    return report;
  }
}

module.exports = SignalReportTool;
