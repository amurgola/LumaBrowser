const RecordId = require('../../../../core/database/RecordId');
const AssistantTable = require('../AssistantTable');
const TriageResult = require('../models/TriageResult');

class TriageRepository extends AssistantTable {
  static ID_PREFIX = 'tri';
  static TABLE = 'hub_assistant_triage';
  static MODEL = TriageResult;
  static COLUMNS = {
    id: 'id', itemId: 'item_id', severity: 'severity', messageKind: 'message_kind', confidence: 'confidence', evidence: 'evidence',
    askedSender: 'asked_sender', needsDetail: 'needs_detail', questions: 'questions', whoIsNeeded: 'who_is_needed',
    neededContactId: 'needed_contact_id', affectedSystem: 'affected_system', summary: 'summary', method: 'method', triagedAt: 'triaged_at',
  };
  static JSON_FIELDS = ['evidence', 'questions'];
  static FLAG_FIELDS = ['askedSender', 'needsDetail'];

  insert(result) {
    const model = TriageResult.from(result);
    return super.insert(model.id ? model : model.with({ id: RecordId.create(TriageRepository.ID_PREFIX) }));
  }

  latestFor(itemId) {
    return this._selectOne('item_id = ?', [itemId], { order: 'triaged_at DESC, id DESC' });
  }

  historyOf(itemId) {
    return this._select('item_id = ?', [itemId], { order: 'triaged_at ASC, id ASC' });
  }
}

module.exports = TriageRepository;
