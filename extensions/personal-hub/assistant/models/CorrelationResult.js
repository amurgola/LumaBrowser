const AssistantRecord = require('./AssistantRecord');
const Severity = require('./Severity');

class CorrelationResult extends AssistantRecord {
  static FIELDS = {
    itemId: AssistantRecord.requiredText(),
    incidentId: AssistantRecord.optionalText(),
    taskId: AssistantRecord.optionalText(),
    attached: AssistantRecord.flag(),
    opened: AssistantRecord.flag(),
    changedPicture: AssistantRecord.flag(),
    reason: AssistantRecord.text(),
    severity: AssistantRecord.optionalOneOf(Severity),
    supersedesId: AssistantRecord.optionalText(),
    delegationId: AssistantRecord.optionalText(),
    knownIssue: AssistantRecord.flag(),
  };
}

module.exports = CorrelationResult;
