const AssistantRecord = require('./AssistantRecord');
const WorkLogKind = require('./WorkLogKind');

class WorkLogEntry extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    at: AssistantRecord.time({ required: true }),
    kind: AssistantRecord.oneOf(WorkLogKind),
    contextId: AssistantRecord.optionalText(),
    taskId: AssistantRecord.optionalText(),
    summary: AssistantRecord.text(),
    refs: AssistantRecord.object(),
  };
}

module.exports = WorkLogEntry;
