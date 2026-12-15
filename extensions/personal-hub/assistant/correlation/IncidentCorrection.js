const AssistantRecord = require('../models/AssistantRecord');

class IncidentCorrection extends AssistantRecord {
  static SPLIT = 'split';
  static MERGE = 'merge';

  static FIELDS = {
    id: AssistantRecord.requiredText(),
    kind: { normalize: (value, label) => {
      if (value === IncidentCorrection.SPLIT || value === IncidentCorrection.MERGE) return value;
      throw new Error(`${label}: "${value}" is not split or merge`);
    } },
    incidentId: AssistantRecord.requiredText(),
    otherIncidentId: AssistantRecord.optionalText(),
    itemId: AssistantRecord.optionalText(),
    signature: AssistantRecord.text(),
    createdAt: AssistantRecord.time({ required: true }),
  };
}

module.exports = IncidentCorrection;
