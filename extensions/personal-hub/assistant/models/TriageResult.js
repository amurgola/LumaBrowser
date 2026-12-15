const AssistantRecord = require('./AssistantRecord');
const Evidence = require('./Evidence');
const MessageKind = require('./MessageKind');
const Severity = require('./Severity');
const WhoIsNeeded = require('./WhoIsNeeded');

class TriageResult extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.optionalText(),
    itemId: AssistantRecord.requiredText(),
    severity: AssistantRecord.oneOf(Severity),
    messageKind: AssistantRecord.oneOf(MessageKind, 'Update'),
    confidence: AssistantRecord.number(0),
    evidence: AssistantRecord.listOf(Evidence),
    askedSender: AssistantRecord.flag(),
    needsDetail: AssistantRecord.flag(),
    questions: AssistantRecord.listOf(),
    whoIsNeeded: AssistantRecord.oneOf(WhoIsNeeded, 'User'),
    neededContactId: AssistantRecord.optionalText(),
    affectedSystem: AssistantRecord.text(),
    summary: AssistantRecord.text(),
    method: AssistantRecord.text('rules'),
    triagedAt: AssistantRecord.time({ required: true }),
  };
}

module.exports = TriageResult;
