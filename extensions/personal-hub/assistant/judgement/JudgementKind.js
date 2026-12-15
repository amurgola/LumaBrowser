const Enumeration = require('../models/Enumeration');

class JudgementKind extends Enumeration {
  static CLASSIFY_ITEM = 'ClassifyItem';
  static MATCH_INCIDENT = 'MatchIncident';
  static ASSESS_SCOPE = 'AssessScope';
  static RANK_HELD = 'RankHeld';
  static INFER_CONTACT_PRIORITY = 'InferContactPriority';
  static RANK_BACKLOG = 'RankBacklog';
  static ALL = ['ClassifyItem', 'MatchIncident', 'AssessScope', 'RankHeld', 'InferContactPriority', 'RankBacklog'];

  static RESULT_KEYS = {
    ClassifyItem: ['severity', 'messageKind', 'confidence', 'needsDetail', 'questions', 'whoIsNeeded', 'neededContactId', 'affectedSystem', 'summary'],
    MatchIncident: ['incidentId', 'taskId', 'reason'],
    AssessScope: ['changedPicture', 'severity', 'reason'],
    RankHeld: ['order', 'reasons'],
    InferContactPriority: ['isPriority', 'reason'],
    RankBacklog: ['order', 'reasons'],
  };

  static OWNERS = {
    ClassifyItem: 'B', MatchIncident: 'J', AssessScope: 'J', RankHeld: 'D', InferContactPriority: 'A', RankBacklog: 'F',
  };

  static isComplete(kind, result) {
    JudgementKind.require(kind, 'JudgementKind');
    if (!result || typeof result !== 'object') return false;
    return JudgementKind.RESULT_KEYS[kind].every((key) => key in result);
  }
}

module.exports = JudgementKind;
