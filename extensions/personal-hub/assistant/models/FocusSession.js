const AssistantRecord = require('./AssistantRecord');
const FocusInterval = require('./FocusInterval');
const FocusSessionState = require('./FocusSessionState');

class FocusSession extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    taskId: AssistantRecord.optionalText(),
    startedAt: AssistantRecord.time({ required: true }),
    intervals: AssistantRecord.listOf(FocusInterval),
    intervalIndex: AssistantRecord.number(0),
    intervalStartedAt: AssistantRecord.time(),
    state: AssistantRecord.oneOf(FocusSessionState, 'Working'),
    endedAt: AssistantRecord.time(),
    endNote: AssistantRecord.text(),
    title: AssistantRecord.text(),
    intervalEndedAt: AssistantRecord.time(),
  };
}

module.exports = FocusSession;
