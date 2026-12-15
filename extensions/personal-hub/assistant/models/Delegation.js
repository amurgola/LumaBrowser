const AssistantRecord = require('./AssistantRecord');
const DelegationMode = require('./DelegationMode');
const DelegationState = require('./DelegationState');
const ReplyBlockReason = require('./ReplyBlockReason');
const ReplyChannel = require('./ReplyChannel');
const Severity = require('./Severity');

class Delegation extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    taskId: AssistantRecord.requiredText(),
    contactId: AssistantRecord.requiredText(),
    mode: AssistantRecord.oneOf(DelegationMode),
    channel: AssistantRecord.optionalOneOf(ReplyChannel),
    message: AssistantRecord.text(),
    askedAt: AssistantRecord.time({ required: true }),
    checkBackAt: AssistantRecord.time({ required: true }),
    state: AssistantRecord.oneOf(DelegationState, 'Waiting'),
    severity: AssistantRecord.optionalOneOf(Severity),
    replyItemId: AssistantRecord.optionalText(),
    replyText: AssistantRecord.text(),
    repliedAt: AssistantRecord.time(),
    closedAt: AssistantRecord.time(),
    handoffBlocked: AssistantRecord.optionalOneOf(ReplyBlockReason),
    returnNow: AssistantRecord.flag(false),
    cardId: AssistantRecord.optionalText(),
  };
}

module.exports = Delegation;
