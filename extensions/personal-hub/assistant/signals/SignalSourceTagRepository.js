const AssistantTable = require('../AssistantTable');
const SignalSourceTag = require('../models/SignalSourceTag');

class SignalSourceTagRepository extends AssistantTable {
  static TABLE = 'hub_assistant_source_tags';
  static MODEL = SignalSourceTag;
  static COLUMNS = {
    id: 'id', sourceKey: 'source_key', sourceKind: 'source_kind', contextId: 'context_id', system: 'system', label: 'label',
    createdAt: 'created_at', updatedAt: 'updated_at', signalNature: 'signal_nature',
  };

  byKey(sourceKey) {
    return this._selectOne('source_key = ?', [sourceKey]);
  }

  listAll() {
    return this._select('', [], { order: 'source_key ASC' });
  }

  forContext(contextId) {
    return this._select('context_id = ?', [contextId], { order: 'source_key ASC' });
  }
}

module.exports = SignalSourceTagRepository;
