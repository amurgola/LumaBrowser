const AssistantTable = require('../AssistantTable');
const CheckRegistration = require('../models/CheckRegistration');

class CheckRegistrationRepository extends AssistantTable {
  static TABLE = 'hub_assistant_checks';
  static MODEL = CheckRegistration;
  static COLUMNS = {
    id: 'id', name: 'name', contextId: 'context_id', system: 'system', intervalMs: 'interval_ms', enabled: 'enabled',
    nextRunAt: 'next_run_at', lastRunAt: 'last_run_at', lastStatus: 'last_status', lastError: 'last_error',
    failingSince: 'failing_since',
  };
  static FLAG_FIELDS = ['enabled'];

  listAll() {
    return this._select('', [], { order: 'id ASC' });
  }

  listDue(at) {
    return this._select('enabled = 1 AND (next_run_at IS NULL OR next_run_at <= ?)', [at], { order: 'next_run_at ASC, id ASC' });
  }

  recordRun(id, { status, error = '', ranAt, nextRunAt, failingSince = null }) {
    return this.update(id, { lastStatus: status, lastError: error, lastRunAt: ranAt, nextRunAt, failingSince });
  }
}

module.exports = CheckRegistrationRepository;
