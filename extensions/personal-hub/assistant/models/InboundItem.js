const AssistantRecord = require('./AssistantRecord');
const SourceKind = require('./SourceKind');
const Severity = require('./Severity');
const Evidence = require('./Evidence');
const SignalNature = require('./SignalNature');

class InboundItem extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    sourceId: AssistantRecord.text(),
    sourceKind: AssistantRecord.oneOf(SourceKind, 'Person'),
    senderName: AssistantRecord.text(),
    senderHandle: AssistantRecord.text(),
    contactId: AssistantRecord.optionalText(),
    contextId: AssistantRecord.optionalText(),
    channel: AssistantRecord.text(),
    receivedAt: AssistantRecord.time({ required: true }),
    title: AssistantRecord.text(),
    content: AssistantRecord.text(),
    threadId: AssistantRecord.optionalText(),
    notificationId: AssistantRecord.optionalText(),
    url: AssistantRecord.text(),
    reportId: AssistantRecord.optionalText(),
    incidentId: AssistantRecord.optionalText(),
    taskId: AssistantRecord.optionalText(),
    affectedSystem: AssistantRecord.text(),
    conversation: AssistantRecord.text(),
    host: AssistantRecord.text(),
    partition: AssistantRecord.text(),
    severityClaim: AssistantRecord.optionalOneOf(Severity),
    evidence: AssistantRecord.listOf(Evidence),
    signalNature: AssistantRecord.optionalOneOf(SignalNature),
    sourceReadAt: AssistantRecord.time(),
  };
}

module.exports = InboundItem;
