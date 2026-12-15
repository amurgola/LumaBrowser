const AssistantTable = require('../AssistantTable');
const RulingRequest = require('../models/RulingRequest');
const RequestState = require('../models/RequestState');

class RulingRequestRepository extends AssistantTable {
  static TABLE = 'hub_assistant_ruling_requests';
  static MODEL = RulingRequest;
  static COLUMNS = {
    id: 'id', kind: 'kind', prompt: 'prompt', answers: 'answers', input: 'input', delivery: 'delivery', state: 'state',
    links: 'links', dedupeKey: 'dedupe_key', requestedBy: 'requested_by', requestedAt: 'requested_at', answeredAt: 'answered_at',
    answerId: 'answer_id', answerValue: 'answer_value', dismissable: 'dismissable', cardId: 'card_id',
  };
  static JSON_FIELDS = ['answers', 'input', 'links'];
  static FLAG_FIELDS = ['dismissable'];

  listOpen(delivery = null) {
    if (delivery) return this._select('state = ? AND delivery = ?', [RequestState.OPEN, delivery], { order: 'requested_at ASC, id ASC' });
    return this._select('state = ?', [RequestState.OPEN], { order: 'requested_at ASC, id ASC' });
  }

  openByDedupe(dedupeKey) {
    if (!dedupeKey) return null;
    return this._selectOne('state = ? AND dedupe_key = ?', [RequestState.OPEN, dedupeKey]);
  }

  answeredByDedupe(dedupeKey) {
    if (!dedupeKey) return null;
    return this._selectOne('state = ? AND dedupe_key = ?', [RequestState.ANSWERED, dedupeKey], { order: 'answered_at DESC' });
  }

  markAnswered(id, { answerId, answerValue = null, at }) {
    return this.update(id, { state: RequestState.ANSWERED, answerId, answerValue, answeredAt: at });
  }

  markWithdrawn(id, at) {
    return this.update(id, { state: RequestState.WITHDRAWN, answeredAt: at });
  }
}

module.exports = RulingRequestRepository;
