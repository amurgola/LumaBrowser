const AssistantTable = require('../AssistantTable');
const Delegation = require('../models/Delegation');
const DelegationState = require('../models/DelegationState');

class DelegationRepository extends AssistantTable {
  static TABLE = 'hub_assistant_delegations';
  static MODEL = Delegation;
  static COLUMNS = {
    id: 'id', taskId: 'task_id', contactId: 'contact_id', mode: 'mode', channel: 'channel', message: 'message', askedAt: 'asked_at',
    checkBackAt: 'check_back_at', state: 'state', severity: 'severity', replyItemId: 'reply_item_id', replyText: 'reply_text',
    repliedAt: 'replied_at', closedAt: 'closed_at', handoffBlocked: 'handoff_blocked', returnNow: 'return_now', cardId: 'card_id',
  };
  static FLAG_FIELDS = ['returnNow'];

  listOpen() {
    return this._select('state <> ?', [DelegationState.DONE], { order: 'check_back_at ASC' });
  }

  listDue(at) {
    return this._select('state = ? AND check_back_at <= ?', [DelegationState.WAITING, at], { order: 'check_back_at ASC' });
  }

  openForTask(taskId) {
    return this._selectOne('task_id = ? AND state <> ?', [taskId, DelegationState.DONE], { order: 'asked_at DESC' });
  }

  waitingOn(contactId) {
    return this._select('contact_id = ? AND state = ?', [contactId, DelegationState.WAITING], { order: 'asked_at ASC' });
  }

  historyOf(taskId) {
    return this._select('task_id = ?', [taskId], { order: 'asked_at ASC' });
  }
}

module.exports = DelegationRepository;
