const AssistantRecord = require('./AssistantRecord');
const SourceKind = require('./SourceKind');

class SignalReporter extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    name: AssistantRecord.requiredText(),
    sourceKind: AssistantRecord.oneOf(SourceKind, 'ScheduledTask'),
    contextId: AssistantRecord.optionalText(),
    system: AssistantRecord.text(),
    tokenHash: AssistantRecord.text(),
    createdAt: AssistantRecord.time(),
    lastSeenAt: AssistantRecord.time(),
    revokedAt: AssistantRecord.time(),
  };
}

module.exports = SignalReporter;
