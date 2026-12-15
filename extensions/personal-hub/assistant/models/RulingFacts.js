const AssistantRecord = require('./AssistantRecord');
const FocusState = require('./FocusState');
const MessageKind = require('./MessageKind');
const Severity = require('./Severity');
const SourceKind = require('./SourceKind');
const TimeWindow = require('./TimeWindow');
const WhoIsNeeded = require('./WhoIsNeeded');

class RulingFacts extends AssistantRecord {
  static FIELDS = {
    contextId: AssistantRecord.optionalText(),
    contactId: AssistantRecord.optionalText(),
    personIsPriority: AssistantRecord.flag(),
    severity: AssistantRecord.optionalOneOf(Severity),
    messageKind: AssistantRecord.optionalOneOf(MessageKind),
    timeWindow: AssistantRecord.optionalOneOf(TimeWindow),
    focusState: AssistantRecord.optionalOneOf(FocusState),
    sourceKind: AssistantRecord.optionalOneOf(SourceKind),
    needsDetail: AssistantRecord.flag(),
    whoIsNeeded: AssistantRecord.optionalOneOf(WhoIsNeeded),
  };
}

module.exports = RulingFacts;
