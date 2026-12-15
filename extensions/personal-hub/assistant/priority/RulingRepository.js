const AssistantTable = require('../AssistantTable');
const Ruling = require('../models/Ruling');

class RulingRepository extends AssistantTable {
  static TABLE = 'hub_assistant_rulings';
  static MODEL = Ruling;
  static COLUMNS = {
    id: 'id', label: 'label', origin: 'origin', conditions: 'conditions', outcome: 'outcome', firstAction: 'first_action',
    delegateTo: 'delegate_to', resurfaceAfterMinutes: 'resurface_after_minutes', note: 'note', enabled: 'enabled',
    sourceDecisionId: 'source_decision_id', createdAt: 'created_at', updatedAt: 'updated_at',
  };
  static JSON_FIELDS = ['conditions'];
  static FLAG_FIELDS = ['enabled'];

  listEnabled() {
    return this._select('enabled = 1', [], { order: 'created_at ASC, id ASC' });
  }

  listAll() {
    return this._select('', [], { order: 'created_at ASC, id ASC' });
  }

  byOrigin(origin) {
    return this._select('origin = ?', [origin], { order: 'created_at ASC, id ASC' });
  }

  replaceOrigin(origin, rulings) {
    this._db.run('DELETE FROM hub_assistant_rulings WHERE origin = ?', origin);
    return rulings.map((ruling) => this.insert(Ruling.from(ruling).with({ origin })));
  }
}

module.exports = RulingRepository;
