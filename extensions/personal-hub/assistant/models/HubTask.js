const AssistantRecord = require('./AssistantRecord');
const TaskOrigin = require('./TaskOrigin');
const TaskState = require('./TaskState');

class HubTask extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    origin: AssistantRecord.oneOf(TaskOrigin, 'Board'),
    contextId: AssistantRecord.optionalText(),
    title: AssistantRecord.text(),
    state: AssistantRecord.oneOf(TaskState, 'Open'),
    resurfaceAt: AssistantRecord.time(),
    parkedReason: AssistantRecord.text(),
    dueAt: AssistantRecord.time(),
    itemIds: AssistantRecord.listOf(),
    columnKey: AssistantRecord.text(),
    url: AssistantRecord.text(),
    createdAt: AssistantRecord.time(),
    sourceId: AssistantRecord.optionalText(),
  };
}

module.exports = HubTask;
