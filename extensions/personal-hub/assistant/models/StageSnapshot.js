const AssistantRecord = require('./AssistantRecord');
const FocusSession = require('./FocusSession');
const StageCard = require('./StageCard');
const StageState = require('./StageState');

class StageSnapshot extends AssistantRecord {
  static FIELDS = {
    state: AssistantRecord.oneOf(StageState, 'Idle'),
    card: AssistantRecord.record(StageCard),
    session: AssistantRecord.record(FocusSession),
    at: AssistantRecord.time(),
  };
}

module.exports = StageSnapshot;
