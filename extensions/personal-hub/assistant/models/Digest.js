const AssistantRecord = require('./AssistantRecord');
const DigestEntry = require('./DigestEntry');
const DigestState = require('./DigestState');

class Digest extends AssistantRecord {
  static FIELDS = {
    id: AssistantRecord.requiredText(),
    slotAt: AssistantRecord.time({ required: true }),
    builtAt: AssistantRecord.time(),
    state: AssistantRecord.oneOf(DigestState, 'Pending'),
    entries: AssistantRecord.listOf(DigestEntry),
    deliveredInHubAt: AssistantRecord.time(),
    deliveredTo: AssistantRecord.listOf(),
  };
}

module.exports = Digest;
