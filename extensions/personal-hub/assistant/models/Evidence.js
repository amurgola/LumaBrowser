const AssistantRecord = require('./AssistantRecord');
const EvidenceKind = require('./EvidenceKind');

class Evidence extends AssistantRecord {
  static FIELDS = {
    kind: AssistantRecord.oneOf(EvidenceKind, 'Note'),
    source: AssistantRecord.text(),
    text: AssistantRecord.text(),
    url: AssistantRecord.text(),
    at: AssistantRecord.time(),
  };
}

module.exports = Evidence;
