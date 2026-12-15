const AssistantRecord = require('./AssistantRecord');
const CardAction = require('./CardAction');
const CardInputKind = require('./CardInputKind');

class CardInput extends AssistantRecord {
  static FIELDS = {
    kind: AssistantRecord.oneOf(CardInputKind),
    label: AssistantRecord.text(),
    options: AssistantRecord.listOf(CardAction),
    placeholder: AssistantRecord.text(),
    suggested: AssistantRecord.optionalText(),
  };
}

module.exports = CardInput;
