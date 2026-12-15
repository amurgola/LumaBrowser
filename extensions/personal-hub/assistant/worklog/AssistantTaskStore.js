const RecordId = require('../../../../core/database/RecordId');
const AssistantEvents = require('../events/AssistantEvents');
const TaskOrigin = require('../models/TaskOrigin');
const TaskState = require('../models/TaskState');

class AssistantTaskStore {
  static WORKSTREAM = 'G';
  static CONTRACT = ['get', 'listActive', 'listParked', 'listWaiting', 'create', 'park', 'dueToResurface', 'resurface', 'markWaiting', 'reopen', 'complete', 'noticeDone', 'attachItem', 'listColumns', 'moveTo', 'addNote', 'statusesOf', 'setStatus'];
  static TASK_ID_PREFIX = 'task';

  constructor({ board, boardTasks, tasks, items, contexts = null, announce = () => {}, bus, now = () => new Date() }) {
    this._board = board;
    this._contexts = contexts;
    this._boardTasks = boardTasks;
    this._tasks = tasks;
    this._items = items;
    this._announce = announce;
    this._bus = bus;
    this._now = now;
  }

  get(taskId) {
    return this._withContext(this._tasks.get(taskId));
  }

  listActive() {
    return this._tasks.listActive().map((task) => this._withContext(task));
  }

  listParked() {
    return this._tasks.listParked().map((task) => this._withContext(task));
  }

  listWaiting() {
    return this._tasks.listWaiting().map((task) => this._withContext(task));
  }

  create({ title, contextId = null, origin, itemIds = [], dueAt = null, description = '' } = {}) {
    const name = this._requireTitle(title);
    this._requireHubOrigin(origin);
    const taskId = this._insertOnBoard({ title: name, description, dueAt });
    this._tasks.setOrigin(taskId, { origin, contextId });
    for (const itemId of itemIds || []) this._linkItem(taskId, itemId);
    const task = this.get(taskId);
    this._boardChanged(taskId, 'created');
    this._bus.emit(AssistantEvents.TASK_CREATED, { task });
    return task;
  }

  park(taskId, { resurfaceAt, reason = '' } = {}) {
    this._requireTask(taskId);
    const when = this._requireResurfaceTime(resurfaceAt);
    const task = this._withContext(this._tasks.setState(taskId, { state: TaskState.PARKED, resurfaceAt: when, parkedReason: reason }));
    this._boardChanged(taskId, 'parked');
    this._bus.emit(AssistantEvents.TASK_PARKED, { task });
    return task;
  }

  dueToResurface(at) {
    return this._tasks.listDueToResurface(this._isoTime(at, 'dueToResurface')).map((task) => this._withContext(task));
  }

  resurface(taskId) {
    const parked = this._requireTask(taskId);
    if (parked.state !== TaskState.PARKED) return parked;
    const task = this._withContext(this._tasks.setState(taskId, { state: TaskState.OPEN }));
    this._boardChanged(taskId, 'resurfaced');
    this._bus.emit(AssistantEvents.TASK_RESURFACED, { task, parkedUntil: parked.resurfaceAt });
    return task;
  }

  markWaiting(taskId) {
    this._requireTask(taskId);
    const task = this._withContext(this._tasks.setState(taskId, { state: TaskState.WAITING }));
    this._boardChanged(taskId, 'waiting');
    return task;
  }

  reopen(taskId) {
    this._requireTask(taskId);
    const task = this._withContext(this._tasks.setState(taskId, { state: TaskState.OPEN }));
    this._tasks.setCompletedAt(taskId, null);
    this._boardChanged(taskId, 'reopened');
    return task;
  }

  complete(taskId) {
    const task = this._requireTask(taskId);
    if (task.state !== TaskState.DONE) {
      this._releaseHold(task);
      this._moveToDone(taskId);
    }
    this._announceCompleted(taskId);
    return this.get(taskId);
  }

  noticeDone(taskId) {
    const task = this.get(taskId);
    if (!task) return null;
    if (task.state !== TaskState.DONE) {
      this._tasks.setCompletedAt(taskId, null);
      return null;
    }
    this._announceCompleted(taskId);
    return task;
  }

  attachItem(taskId, itemId) {
    this._requireTask(taskId);
    this._linkItem(taskId, itemId);
    return this.get(taskId);
  }

  listColumns() {
    return this._board.listColumns();
  }

  async moveTo(taskId, columnKey, { status = null } = {}) {
    const task = this._requireTask(taskId);
    if (this._isDoneColumn(columnKey)) this._releaseHold(task);
    const outcome = (await this._board.moveTask(taskId, columnKey, status ? { status } : {})) || {};
    if (outcome.moved) this.noticeDone(taskId);
    const { needsStatus = false, statuses = [], column = null } = outcome;
    return { task: this.get(taskId), moved: !!outcome.moved, needsStatus, statuses, column };
  }

  statusesOf(taskId) {
    this._requireTask(taskId);
    return this._board.taskStatuses(taskId);
  }

  async setStatus(taskId, status) {
    this._requireTask(taskId);
    const outcome = (await this._board.setTaskStatus(taskId, status)) || {};
    if (outcome.moved) this.noticeDone(taskId);
    return { task: this.get(taskId), moved: !!outcome.moved };
  }

  addNote(taskId, text) {
    const task = this._requireTask(taskId);
    return task.sourceId ? this._board.addMessage(taskId, text) : this._board.addNote(taskId, text);
  }


  _insertOnBoard({ title, description, dueAt }) {
    const taskId = RecordId.create(AssistantTaskStore.TASK_ID_PREFIX);
    this._boardTasks.insert({ id: taskId, title, description: String(description || ''), columnKey: this._firstColumnKey(), dueAt: dueAt || null });
    return taskId;
  }

  _firstColumnKey() {
    const columns = this._board.listColumns();
    if (!columns.length) throw new Error('The board has no columns.');
    const open = columns.find((column) => !column.isDone && !column.myPartDone);
    return (open || columns[0]).key;
  }

  _announceCompleted(taskId) {
    if (this._tasks.completedAt(taskId)) return;
    const completedAt = this._now().toISOString();
    this._tasks.setCompletedAt(taskId, completedAt);
    const task = this.get(taskId);
    this._bus.emit(AssistantEvents.TASK_COMPLETED, { task: task.state === TaskState.DONE ? task : task.with({ state: TaskState.DONE }), completedAt });
  }

  _releaseHold(task) {
    if (task.state !== TaskState.OPEN && task.state !== TaskState.DONE) this._tasks.setState(task.id, { state: TaskState.OPEN });
  }

  _isDoneColumn(columnKey) {
    return this._board.listColumns().some((column) => column.key === columnKey && (column.isDone || column.myPartDone));
  }

  _moveToDone(taskId) {
    const done = this._board.listColumns().find((column) => column.isDone);
    if (!done) throw new Error('The board has no done column.');
    const moving = this._board.moveTask(taskId, done.key);
    if (moving && typeof moving.then === 'function') moving.then(null, () => {});
  }

  _linkItem(taskId, itemId) {
    const item = this._items.get(itemId);
    if (!item) return;
    this._items.attach(itemId, { incidentId: item.incidentId, taskId });
  }

  _boardChanged(taskId, reason) {
    this._announce('task.changed', { taskId, reason });
  }

  _withContext(task) {
    if (!task || task.contextId || !task.sourceId || !this._contexts) return task;
    const contextId = this._contexts.forSource('tasks', task.sourceId);
    return contextId ? task.with({ contextId }) : task;
  }

  _requireTask(taskId) {
    const task = this.get(taskId);
    if (!task) throw new Error(`No task ${taskId}.`);
    return task;
  }

  _requireTitle(title) {
    const name = String(title || '').trim();
    if (!name) throw new Error('A task needs a title.');
    return name;
  }

  _requireHubOrigin(origin) {
    TaskOrigin.require(origin, 'AssistantTaskStore.create origin');
    if (origin === TaskOrigin.BOARD) throw new Error('A task the assistant creates is a Hub task, not a Board one.');
  }

  _requireResurfaceTime(resurfaceAt) {
    if (!resurfaceAt) throw new Error('A parked task needs the time it comes back.');
    return this._isoTime(resurfaceAt, 'park resurfaceAt');
  }

  _isoTime(value, label) {
    const date = value instanceof Date ? value : new Date(value);
    if (!Number.isFinite(date.getTime())) throw new Error(`AssistantTaskStore ${label}: "${value}" is not a time.`);
    return date.toISOString();
  }
}

module.exports = AssistantTaskStore;
