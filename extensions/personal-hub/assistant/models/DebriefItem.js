const AssistantRecord = require('./AssistantRecord');
const DebriefAction = require('./DebriefAction');
const DebriefKind = require('./DebriefKind');
const DebriefState = require('./DebriefState');

class DebriefItem extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    kind: AssistantRecord.oneOf(DebriefKind),
    prompt: AssistantRecord.text(),
    allowedAnswers: AssistantRecord.listOf(DebriefAction),
    itemId: AssistantRecord.optionalText(),
    decisionId: AssistantRecord.optionalText(),
    incidentId: AssistantRecord.optionalText(),
    state: AssistantRecord.oneOf(DebriefState, 'Held'),
    rank: AssistantRecord.optionalNumber(),
    heldAt: AssistantRecord.time({ required: true }),
    shownAt: AssistantRecord.time(),
    answeredAt: AssistantRecord.time(),
    answer: AssistantRecord.optionalOneOf(DebriefAction),
    cardId: AssistantRecord.optionalText(),
    coveredBy: AssistantRecord.optionalText(),
  };
}

module.exports = DebriefItem;
