const AssistantRecord = require('./AssistantRecord');

class RecurringTask extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    title: AssistantRecord.requiredText(),
    contextId: AssistantRecord.optionalText(),
    daysOfMonth: AssistantRecord.listOf(),
    lastDayOfMonth: AssistantRecord.flag(),
    leadDays: AssistantRecord.number(0),
    enabled: AssistantRecord.flag(true),
    lastCreatedFor: AssistantRecord.text(),
    createdAt: AssistantRecord.time(),
  };
}

module.exports = RecurringTask;
