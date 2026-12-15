const AssistantRecord = require('./AssistantRecord');
const CorrectionDirection = require('./CorrectionDirection');
const DecisionOutcome = require('./DecisionOutcome');
const FirstAction = require('./FirstAction');
const FocusState = require('./FocusState');
const MessageKind = require('./MessageKind');
const Severity = require('./Severity');
const TimeWindow = require('./TimeWindow');

class PriorityDecision extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    itemId: AssistantRecord.requiredText(),
    incidentId: AssistantRecord.optionalText(),
    contactId: AssistantRecord.optionalText(),
    contextId: AssistantRecord.optionalText(),
    outcome: AssistantRecord.oneOf(DecisionOutcome),
    rulingId: AssistantRecord.optionalText(),
    firstAction: AssistantRecord.optionalOneOf(FirstAction),
    firstActionRulingId: AssistantRecord.optionalText(),
    delegateTo: AssistantRecord.optionalText(),
    reason: AssistantRecord.text(),
    severity: AssistantRecord.optionalOneOf(Severity),
    messageKind: AssistantRecord.optionalOneOf(MessageKind),
    timeWindow: AssistantRecord.optionalOneOf(TimeWindow),
    focusState: AssistantRecord.optionalOneOf(FocusState),
    resurfaceAt: AssistantRecord.time(),
    supersedesId: AssistantRecord.optionalText(),
    correction: AssistantRecord.optionalOneOf(CorrectionDirection),
    decidedAt: AssistantRecord.time({ required: true }),
  };
}

module.exports = PriorityDecision;
