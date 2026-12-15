const AssistantRecord = require('./AssistantRecord');
const Severity = require('./Severity');

class IncidentAttachment extends AssistantRecord {
  static FIELDS = {
    incidentId: AssistantRecord.requiredText(),
    itemId: AssistantRecord.requiredText(),
    attachedAt: AssistantRecord.time({ required: true }),
    changedPicture: AssistantRecord.flag(),
    severityBefore: AssistantRecord.optionalOneOf(Severity),
    severityAfter: AssistantRecord.optionalOneOf(Severity),
    reason: AssistantRecord.text(),
  };
}

module.exports = IncidentAttachment;
