const AssistantTable = require('../AssistantTable');
const PriorityDecision = require('../models/PriorityDecision');

class DecisionRepository extends AssistantTable {
  static TABLE = 'hub_assistant_decisions';
  static MODEL = PriorityDecision;
  static COLUMNS = {
    id: 'id', itemId: 'item_id', incidentId: 'incident_id', contactId: 'contact_id', contextId: 'context_id', outcome: 'outcome',
    rulingId: 'ruling_id', firstAction: 'first_action', firstActionRulingId: 'first_action_ruling_id', delegateTo: 'delegate_to',
    reason: 'reason', severity: 'severity', messageKind: 'message_kind',
    timeWindow: 'time_window', focusState: 'focus_state', resurfaceAt: 'resurface_at', supersedesId: 'supersedes_id',
    correction: 'correction', decidedAt: 'decided_at',
  };

  latestFor(itemId) {
    return this._selectOne('item_id = ?', [itemId], { order: 'decided_at DESC, id DESC' });
  }

  historyOf(itemId) {
    return this._select('item_id = ?', [itemId], { order: 'decided_at ASC, id ASC' });
  }

  decidedSince(since, limit = 200) {
    return this._select('decided_at >= ?', [since], { order: 'decided_at DESC', limit });
  }

  isSuperseded(id) {
    return !!(id && this._selectOne('supersedes_id = ?', [id]));
  }

  markCorrected(id, direction) {
    return this.update(id, { correction: direction });
  }
}

module.exports = DecisionRepository;
