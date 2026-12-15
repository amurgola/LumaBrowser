const HubTask = require('../models/HubTask');
const TaskOrigin = require('../models/TaskOrigin');
const TaskState = require('../models/TaskState');

class AssistantTaskRepository {
  static COLUMN_FINISHED = '(COALESCE(c.is_done, 0) = 1 OR COALESCE(c.my_part_done, 0) = 1)';
  static SELECT = `SELECT t.*, ${AssistantTaskRepository.COLUMN_FINISHED} AS column_done FROM hub_tasks t LEFT JOIN hub_board_columns c ON c.key = t.column_key`;
  static STORED_STATES = [TaskState.PARKED, TaskState.WAITING];

  constructor(db) {
    this._db = db;
  }

  get(taskId) {
    const row = this._db.query(`${AssistantTaskRepository.SELECT} WHERE t.id = ?`, taskId)[0];
    return row ? this._hydrate(row) : null;
  }

  listActive(limit = 2000) {
    return this._list(`t.archived = 0 AND t.hidden = 0 AND t.assistant_state = '' AND NOT ${AssistantTaskRepository.COLUMN_FINISHED}`, [], limit);
  }

  listDueToResurface(at) {
    return this._list('t.assistant_state = ? AND t.resurface_at IS NOT NULL AND t.resurface_at <= ?', [TaskState.PARKED, at], 1000);
  }

  listParked() {
    return this._list('t.assistant_state = ?', [TaskState.PARKED], 2000);
  }

  listWaiting() {
    return this._list('t.assistant_state = ?', [TaskState.WAITING], 2000);
  }

  setState(taskId, { state, resurfaceAt = null, parkedReason = '' }) {
    TaskState.require(state, 'AssistantTaskRepository.setState state');
    if (state === TaskState.DONE) throw new Error('Done is the board column; move the task on the board instead.');
    const stored = AssistantTaskRepository.STORED_STATES.includes(state) ? state : '';
    const parked = state === TaskState.PARKED;
    this._db.run(
      'UPDATE hub_tasks SET assistant_state = ?, resurface_at = ?, parked_reason = ?, updated_at = ? WHERE id = ?',
      stored, parked ? resurfaceAt : null, parked ? parkedReason || '' : '', new Date().toISOString(), taskId,
    );
    return this.get(taskId);
  }

  setOrigin(taskId, { origin, contextId = null }) {
    TaskOrigin.require(origin, 'AssistantTaskRepository.setOrigin origin');
    this._db.run('UPDATE hub_tasks SET origin = ?, context_id = ? WHERE id = ?', origin, contextId || '', taskId);
    return this.get(taskId);
  }

  completedAt(taskId) {
    const row = this._db.query('SELECT completed_at FROM hub_tasks WHERE id = ?', taskId)[0];
    return row ? row.completed_at || null : null;
  }

  setCompletedAt(taskId, at) {
    this._db.run('UPDATE hub_tasks SET completed_at = ? WHERE id = ?', at || null, taskId);
  }

  _list(where, params, limit) {
    return this._db.query(`${AssistantTaskRepository.SELECT} WHERE ${where} ORDER BY t.created_at ASC LIMIT ?`, ...params, limit)
      .map((row) => this._hydrate(row));
  }

  _itemIds(taskId) {
    return this._db.query('SELECT id FROM hub_assistant_items WHERE task_id = ? ORDER BY received_at ASC', taskId).map((row) => row.id);
  }

  _hydrate(row) {
    const done = Number(row.column_done) === 1;
    return HubTask.from({
      id: row.id,
      origin: row.origin || TaskOrigin.BOARD,
      contextId: row.context_id || null,
      title: row.title,
      state: row.assistant_state || (done ? TaskState.DONE : TaskState.OPEN),
      resurfaceAt: row.resurface_at || null,
      parkedReason: row.parked_reason || '',
      dueAt: row.due_at || null,
      itemIds: this._itemIds(row.id),
      columnKey: row.column_key,
      url: row.url || '',
      createdAt: row.created_at || null,
      sourceId: row.source_id || null,
    });
  }
}

module.exports = AssistantTaskRepository;
