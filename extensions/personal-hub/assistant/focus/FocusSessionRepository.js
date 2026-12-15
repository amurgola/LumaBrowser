const AssistantTable = require('../AssistantTable');
const FocusSession = require('../models/FocusSession');
const FocusSessionState = require('../models/FocusSessionState');

class FocusSessionRepository extends AssistantTable {
  static TABLE = 'hub_assistant_focus_sessions';
  static MODEL = FocusSession;
  static COLUMNS = {
    id: 'id', taskId: 'task_id', startedAt: 'started_at', intervals: 'intervals', intervalIndex: 'interval_index',
    intervalStartedAt: 'interval_started_at', state: 'state', endedAt: 'ended_at', endNote: 'end_note', title: 'title',
    intervalEndedAt: 'interval_ended_at',
  };
  static JSON_FIELDS = ['intervals'];

  running() {
    return this._selectOne('state IN (?, ?)', [FocusSessionState.WORKING, FocusSessionState.BREAK], { order: 'started_at DESC' });
  }

  recent(limit = 20) {
    return this._select('', [], { order: 'started_at DESC', limit });
  }

  startedBetween(start, end) {
    return this._select('started_at >= ? AND started_at < ?', [start, end], { order: 'started_at ASC' });
  }
}

module.exports = FocusSessionRepository;
