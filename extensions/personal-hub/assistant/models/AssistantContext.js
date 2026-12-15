const AssistantRecord = require('./AssistantRecord');
const BacklogEntry = require('./BacklogEntry');
const Delegation = require('./Delegation');
const FocusSession = require('./FocusSession');
const HubTask = require('./HubTask');
const Incident = require('./Incident');
const RecentItem = require('./RecentItem');

class AssistantContext extends AssistantRecord {
  static FIELDS = {
    board: AssistantRecord.listOf(HubTask),
    waiting: AssistantRecord.listOf(Delegation),
    parked: AssistantRecord.listOf(HubTask),
    openIncidents: AssistantRecord.listOf(Incident),
    recent: AssistantRecord.listOf(RecentItem),
    backlog: AssistantRecord.listOf(BacklogEntry),
    focus: AssistantRecord.record(FocusSession),
    builtAt: AssistantRecord.time({ required: true }),
  };
}

module.exports = AssistantContext;
