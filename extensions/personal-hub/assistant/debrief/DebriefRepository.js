const AssistantTable = require('../AssistantTable');
const DebriefItem = require('../models/DebriefItem');
const DebriefState = require('../models/DebriefState');

class DebriefRepository extends AssistantTable {
  static TABLE = 'hub_assistant_debrief';
  static MODEL = DebriefItem;
  static COLUMNS = {
    id: 'id', kind: 'kind', prompt: 'prompt', allowedAnswers: 'allowed_answers', itemId: 'item_id', decisionId: 'decision_id',
    incidentId: 'incident_id', state: 'state', rank: 'rank', heldAt: 'held_at', shownAt: 'shown_at', answeredAt: 'answered_at',
    answer: 'answer', cardId: 'card_id', coveredBy: 'covered_by',
  };
  static JSON_FIELDS = ['allowedAnswers'];

  listHeld() {
    return this._select('state = ?', [DebriefState.HELD], { order: 'held_at ASC, id ASC', limit: 10000 });
  }

  listShownUnanswered() {
    return this._select('state = ?', [DebriefState.SHOWN], { order: 'shown_at ASC, id ASC' });
  }

  openForItem(itemId) {
    return this._selectOne('item_id = ? AND state IN (?, ?)', [itemId, DebriefState.HELD, DebriefState.SHOWN], { order: 'held_at DESC' });
  }

  openForItems(itemIds) {
    if (!itemIds.length) return [];
    const marks = itemIds.map(() => '?').join(', ');
    return this._select(`item_id IN (${marks}) AND state IN (?, ?)`, [...itemIds, DebriefState.HELD, DebriefState.SHOWN], { order: 'held_at ASC, id ASC' });
  }

  coveredBy(id) {
    return this._select('covered_by = ?', [id], { order: 'held_at ASC, id ASC' });
  }

  markCovered(id, coveredBy) {
    return this.update(id, { state: DebriefState.SUPERSEDED, coveredBy, cardId: null });
  }

  openForDecision(decisionId) {
    return this._selectOne('decision_id = ? AND state IN (?, ?)', [decisionId, DebriefState.HELD, DebriefState.SHOWN], { order: 'held_at DESC' });
  }

  setRank(id, rank) {
    return this.update(id, { rank });
  }

  markShown(id, at) {
    return this.update(id, { state: DebriefState.SHOWN, shownAt: at });
  }

  markHeld(id) {
    return this.update(id, { state: DebriefState.HELD });
  }

  markAnswered(id, answer, at) {
    return this.update(id, { state: DebriefState.ANSWERED, answer, answeredAt: at });
  }

  markDigested(id) {
    return this.update(id, { state: DebriefState.DIGESTED });
  }

  markSuperseded(id) {
    return this.update(id, { state: DebriefState.SUPERSEDED });
  }
}

module.exports = DebriefRepository;
