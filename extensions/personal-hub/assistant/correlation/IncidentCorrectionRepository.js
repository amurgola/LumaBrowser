const RecordId = require('../../../../core/database/RecordId');
const AssistantTable = require('../AssistantTable');
const IncidentCorrection = require('./IncidentCorrection');

class IncidentCorrectionRepository extends AssistantTable {
  static ID_PREFIX = 'icor';
  static TABLE = 'hub_assistant_incident_corrections';
  static MODEL = IncidentCorrection;
  static COLUMNS = {
    id: 'id', kind: 'kind', incidentId: 'incident_id', otherIncidentId: 'other_incident_id', itemId: 'item_id',
    signature: 'signature', createdAt: 'created_at',
  };

  insert(correction) {
    return super.insert({ ...correction, id: correction.id || RecordId.create(IncidentCorrectionRepository.ID_PREFIX) });
  }

  splitsFor(signature) {
    return this._select('kind = ? AND signature = ?', [IncidentCorrection.SPLIT, signature], { order: 'created_at ASC' });
  }

  mergedAway(incidentId) {
    return this._selectOne('kind = ? AND other_incident_id = ?', [IncidentCorrection.MERGE, incidentId], { order: 'created_at DESC' });
  }
}

module.exports = IncidentCorrectionRepository;
