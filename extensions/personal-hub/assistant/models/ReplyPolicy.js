const AssistantRecord = require('./AssistantRecord');
const ReplyChannel = require('./ReplyChannel');
const ReplyMode = require('./ReplyMode');

class ReplyPolicy extends AssistantRecord {
  static FIELDS = {
    contactId: AssistantRecord.requiredText(),
    mode: AssistantRecord.oneOf(ReplyMode, 'Silent'),
    allowedChannels: AssistantRecord.listOf(ReplyChannel),
    neverChannels: AssistantRecord.listOf(ReplyChannel),
    personTold: AssistantRecord.flag(),
    toldAt: AssistantRecord.time(),
    toneNotes: AssistantRecord.text(),
    disclosure: AssistantRecord.text(),
    decidedAt: AssistantRecord.time(),
    updatedAt: AssistantRecord.time(),
  };
}

module.exports = ReplyPolicy;
