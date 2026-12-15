const StageCard = require('../models/StageCard');
const CardState = require('../models/CardState');
const JsonColumn = require('../../../../core/database/JsonColumn');

class StageCardRepository {
  static LIVE_STATES = [CardState.QUEUED, CardState.SHOWING];

  constructor(db) {
    this._db = db;
  }

  get(id) {
    const row = this._db.query('SELECT * FROM hub_assistant_cards WHERE id = ?', id)[0];
    return row ? StageCardRepository.hydrate(row) : null;
  }

  save(card) {
    const model = StageCard.from(card);
    const values = [model.kind, model.producer, model.state, model.delivery, model.dedupeKey, JSON.stringify(model.toJSON()), model.createdAt, model.resolvedAt];
    const changed = this._db.run(
      'UPDATE hub_assistant_cards SET kind = ?, producer = ?, state = ?, delivery = ?, dedupe_key = ?, card = ?, created_at = ?, resolved_at = ? WHERE id = ?',
      ...values, model.id,
    ).changes;
    if (!changed) {
      this._db.run(
        'INSERT INTO hub_assistant_cards (kind, producer, state, delivery, dedupe_key, card, created_at, resolved_at, id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ...values, model.id,
      );
    }
    return this.get(model.id);
  }

  listLive() {
    return this._db.query('SELECT * FROM hub_assistant_cards WHERE state IN (?, ?) ORDER BY created_at ASC', ...StageCardRepository.LIVE_STATES)
      .map(StageCardRepository.hydrate)
      .sort(StageCard.showOrder);
  }

  liveByDedupe(dedupeKey) {
    if (!dedupeKey) return null;
    const row = this._db.query('SELECT * FROM hub_assistant_cards WHERE dedupe_key = ? AND state IN (?, ?) LIMIT 1', dedupeKey, ...StageCardRepository.LIVE_STATES)[0];
    return row ? StageCardRepository.hydrate(row) : null;
  }

  close(id, { state, actionId = null, inputValue = null, at }) {
    const card = this.get(id);
    if (!card) return null;
    const closed = card.with({ state: CardState.require(state), resolvedAt: at });
    this.save(closed);
    this._db.run('UPDATE hub_assistant_cards SET action_id = ?, input_value = ? WHERE id = ?', actionId, inputValue, id);
    return this.get(id);
  }

  outcomeOf(id) {
    const row = this._db.query('SELECT * FROM hub_assistant_cards WHERE id = ?', id)[0];
    return row ? { card: StageCardRepository.hydrate(row), actionId: row.action_id, inputValue: row.input_value } : null;
  }

  static hydrate(row) {
    return StageCard.from(JsonColumn.parse(row.card, {}));
  }
}

module.exports = StageCardRepository;
