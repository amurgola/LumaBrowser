const AssistantRecord = require('./AssistantRecord');
const ReplyChannel = require('./ReplyChannel');
const ReplyPurpose = require('./ReplyPurpose');
const ReplyStatus = require('./ReplyStatus');

class SentReply extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    contactId: AssistantRecord.requiredText(),
    itemId: AssistantRecord.optionalText(),
    channel: AssistantRecord.oneOf(ReplyChannel),
    purpose: AssistantRecord.oneOf(ReplyPurpose),
    text: AssistantRecord.text(),
    status: AssistantRecord.oneOf(ReplyStatus, 'Sent'),
    error: AssistantRecord.text(),
    threadId: AssistantRecord.optionalText(),
    sentAt: AssistantRecord.time({ required: true }),
  };
}

module.exports = SentReply;
