const AssistantTable = require('../AssistantTable');
const WorkLogEntry = require('../models/WorkLogEntry');

class WorkLogRepository extends AssistantTable {
  static TABLE = 'hub_assistant_worklog';
  static MODEL = WorkLogEntry;
  static COLUMNS = { id: 'id', at: 'at', kind: 'kind', contextId: 'context_id', taskId: 'task_id', summary: 'summary', refs: 'refs' };
  static JSON_FIELDS = ['refs'];

  between(start, end, limit = 5000) {
    return this._select('at >= ? AND at < ?', [start, end], { order: 'at ASC, id ASC', limit });
  }

  forContext(contextId, start, end, limit = 5000) {
    return this._select('context_id = ? AND at >= ? AND at < ?', [contextId, start, end], { order: 'at ASC, id ASC', limit });
  }

  forTask(taskId, limit = 5000) {
    return this._select('task_id = ?', [taskId], { order: 'at ASC, id ASC', limit });
  }
}

module.exports = WorkLogRepository;
