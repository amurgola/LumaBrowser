const AssistantRecord = require('./AssistantRecord');
const InboundItem = require('./InboundItem');
const PriorityDecision = require('./PriorityDecision');
const TriageResult = require('./TriageResult');

class RecentItem extends AssistantRecord {
  static FIELDS = {
    item: AssistantRecord.record(InboundItem, { required: true }),
    triage: AssistantRecord.record(TriageResult),
    decision: AssistantRecord.record(PriorityDecision),
  };
}

module.exports = RecentItem;
