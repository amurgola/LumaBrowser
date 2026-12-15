const AssistantRecord = require('./AssistantRecord');
const Evidence = require('./Evidence');
const Severity = require('./Severity');
const SourceKind = require('./SourceKind');

class SignalReport extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    reporterId: AssistantRecord.requiredText(),
    sourceKind: AssistantRecord.oneOf(SourceKind, 'ScheduledTask'),
    contextId: AssistantRecord.optionalText(),
    system: AssistantRecord.text(),
    severityClaim: AssistantRecord.oneOf(Severity, 'SuspectedOutage'),
    title: AssistantRecord.text(),
    evidence: AssistantRecord.listOf(Evidence),
    observedAt: AssistantRecord.time({ required: true }),
    receivedAt: AssistantRecord.time(),
    itemId: AssistantRecord.optionalText(),
    lastReceivedAt: AssistantRecord.time(),
    repeats: AssistantRecord.number(0),
  };
}

module.exports = SignalReport;
