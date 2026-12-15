const AssistantRecord = require('./AssistantRecord');

class BacklogEntry extends AssistantRecord {
  static FIELDS = {
    taskId: AssistantRecord.requiredText(),
    rank: AssistantRecord.number(),
    score: AssistantRecord.number(),
    contextId: AssistantRecord.optionalText(),
    reason: AssistantRecord.text(),
  };
}

module.exports = BacklogEntry;
