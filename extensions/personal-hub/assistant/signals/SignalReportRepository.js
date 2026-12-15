const AssistantTable = require('../AssistantTable');
const SignalReport = require('../models/SignalReport');

class SignalReportRepository extends AssistantTable {
  static TABLE = 'hub_assistant_reports';
  static MODEL = SignalReport;
  static COLUMNS = {
    id: 'id', reporterId: 'reporter_id', sourceKind: 'source_kind', contextId: 'context_id', system: 'system',
    severityClaim: 'severity_claim', title: 'title', evidence: 'evidence', observedAt: 'observed_at', receivedAt: 'received_at',
    itemId: 'item_id', lastReceivedAt: 'last_received_at', repeats: 'repeats',
  };
  static JSON_FIELDS = ['evidence'];

  recent(limit = 100) {
    return this._select('', [], { order: 'received_at DESC', limit });
  }

  ofReporter(reporterId, limit = 100) {
    return this._select('reporter_id = ?', [reporterId], { order: 'received_at DESC', limit });
  }

  latestAbout(reporterId, system, since = null, limit = 20) {
    const window = since ? ' AND COALESCE(last_received_at, received_at) >= ?' : '';
    const params = since ? [reporterId, system, since] : [reporterId, system];
    return this._select(`reporter_id = ? AND system = ?${window}`, params, { order: 'COALESCE(last_received_at, received_at) DESC, rowid DESC', limit });
  }

  linkItem(id, itemId) {
    return this.update(id, { itemId });
  }
}

module.exports = SignalReportRepository;
