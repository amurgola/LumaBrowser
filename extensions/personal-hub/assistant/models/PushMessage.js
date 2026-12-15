const AssistantRecord = require('./AssistantRecord');
const PushKind = require('./PushKind');

class PushMessage extends AssistantRecord {
  static FIELDS = {
    kind: AssistantRecord.oneOf(PushKind),
    title: AssistantRecord.text(),
    body: AssistantRecord.text(),
    path: AssistantRecord.text(),
    deviceIds: AssistantRecord.listOf(),
    refs: AssistantRecord.object(),
  };
}

module.exports = PushMessage;
