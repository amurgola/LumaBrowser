const AssistantRecord = require('./AssistantRecord');

class DigestEntry extends AssistantRecord {
  static FIELDS = {
    itemId: AssistantRecord.optionalText(),
    decisionId: AssistantRecord.optionalText(),
    taskId: AssistantRecord.optionalText(),
    threadId: AssistantRecord.optionalText(),
    contextId: AssistantRecord.optionalText(),
    contextName: AssistantRecord.optionalText(),
    contextColor: AssistantRecord.optionalText(),
    title: AssistantRecord.text(),
    line: AssistantRecord.text(),
    rank: AssistantRecord.number(),
  };
}

module.exports = DigestEntry;
