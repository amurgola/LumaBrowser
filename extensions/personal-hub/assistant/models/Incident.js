const AssistantRecord = require('./AssistantRecord');
const IncidentState = require('./IncidentState');
const Severity = require('./Severity');

class Incident extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    contextId: AssistantRecord.optionalText(),
    affectedSystem: AssistantRecord.text(),
    state: AssistantRecord.oneOf(IncidentState, 'Suspected'),
    severity: AssistantRecord.optionalOneOf(Severity),
    firstSeenAt: AssistantRecord.time({ required: true }),
    lastSeenAt: AssistantRecord.time({ required: true }),
    itemIds: AssistantRecord.listOf(),
    taskId: AssistantRecord.optionalText(),
    summary: AssistantRecord.text(),
    resolvedAt: AssistantRecord.time(),
  };
}

module.exports = Incident;
