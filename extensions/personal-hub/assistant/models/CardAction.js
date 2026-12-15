const AssistantRecord = require('./AssistantRecord');

class CardAction extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    label: AssistantRecord.requiredText(),
    primary: AssistantRecord.flag(),
  };
}

module.exports = CardAction;
