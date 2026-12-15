const ScriptedFake = require('./ScriptedFake');
const HubTask = require('../models/HubTask');
const TaskState = require('../models/TaskState');
const TaskOrigin = require('../models/TaskOrigin');
const AssistantEvents = require('../events/AssistantEvents');

class FakeAssistantTaskStore extends ScriptedFake {
  constructor(options = {}) {
    super(options);
    this.tasks = new Map();
    this.announcedDone = new Set();
    this.columns = [{ key: 'todo', title: 'To do', isDone: false }, { key: 'doing', title: 'Doing', isDone: false }, { key: 'done', title: 'Done', isDone: true }];
    this.notes = [];
  }

  addTask(task) {
    const model = HubTask.from({ origin: TaskOrigin.BOARD, createdAt: this._nowIso(), ...task });
    this.tasks.set(model.id, model);
    return model;
  }

  get(taskId) {
    return this._call('get', [taskId], () => this.tasks.get(taskId) || null);
  }

  listActive() {
    return this._call('listActive', [], () => this._inState(TaskState.OPEN));
  }

  listParked() {
    return this._call('listParked', [], () => this._inState(TaskState.PARKED));
  }

  listWaiting() {
    return this._call('listWaiting', [], () => this._inState(TaskState.WAITING));
  }

  create(task) {
    return this._call('create', [task], () => {
      const created = this.addTask({ ...task, id: task.id || this._id('task'), origin: task.origin || TaskOrigin.HUB });
      this._emit(AssistantEvents.TASK_CREATED, { task: created });
      return created;
    });
  }

  park(taskId, { resurfaceAt, reason = '' } = {}) {
    return this._call('park', [taskId, { resurfaceAt, reason }], () => {
      if (!resurfaceAt) throw new Error('A parked task needs a resurface time.');
      const parked = this._change(taskId, { state: TaskState.PARKED, resurfaceAt, parkedReason: reason });
      this._emit(AssistantEvents.TASK_PARKED, { task: parked });
      return parked;
    });
  }

  dueToResurface(at) {
    return this._call('dueToResurface', [at], () => this._inState(TaskState.PARKED).filter((task) => task.resurfaceAt && task.resurfaceAt <= at));
  }

  resurface(taskId) {
    return this._call('resurface', [taskId], () => {
      const task = this._change(taskId, { state: TaskState.OPEN, resurfaceAt: null, parkedReason: '' });
      this._emit(AssistantEvents.TASK_RESURFACED, { task });
      return task;
    });
  }

  markWaiting(taskId) {
    return this._call('markWaiting', [taskId], () => this._change(taskId, { state: TaskState.WAITING, resurfaceAt: null }));
  }

  reopen(taskId) {
    return this._call('reopen', [taskId], () => {
      this.announcedDone.delete(taskId);
      return this._change(taskId, { state: TaskState.OPEN, resurfaceAt: null, parkedReason: '' });
    });
  }

  complete(taskId) {
    return this._call('complete', [taskId], () => {
      const done = this._change(taskId, { state: TaskState.DONE });
      this._announceDone(done);
      return done;
    });
  }

  noticeDone(taskId) {
    return this._call('noticeDone', [taskId], () => {
      const task = this.tasks.get(taskId);
      if (!task) return null;
      if (task.state !== TaskState.DONE) {
        this.announcedDone.delete(taskId);
        return null;
      }
      this._announceDone(task);
      return task;
    });
  }

  attachItem(taskId, itemId) {
    return this._call('attachItem', [taskId, itemId], () => {
      const task = this.tasks.get(taskId);
      return this._change(taskId, { itemIds: [...new Set([...task.itemIds, itemId])] });
    });
  }

  listColumns() {
    return this._call('listColumns', [], () => this.columns);
  }

  moveTo(taskId, columnKey, { status = null } = {}) {
    return this._call('moveTo', [taskId, columnKey, { status }], () => {
      const done = this.columns.some((column) => column.key === columnKey && (column.isDone || column.myPartDone));
      const moved = this._change(taskId, done ? { columnKey, state: TaskState.DONE } : { columnKey });
      if (done) this._announceDone(moved);
      return { task: moved, moved: true, needsStatus: false, statuses: [], column: null };
    });
  }

  statusesOf(taskId) {
    return this._call('statusesOf', [taskId], () => (this.statuses && this.statuses[taskId]) || { current: '', statuses: [] });
  }

  setStatus(taskId, status) {
    return this._call('setStatus', [taskId, status], () => {
      const known = ((this.statuses && this.statuses[taskId]) || { statuses: [] }).statuses.find((entry) => entry.status === status) || {};
      return known.columnKey ? this.moveTo(taskId, known.columnKey, { status }) : { task: this.get(taskId), moved: true };
    });
  }

  addNote(taskId, text) {
    return this._call('addNote', [taskId, text], () => {
      const note = { taskId, body: String(text || '').trim(), direction: 'note', at: this._nowIso() };
      this.notes.push(note);
      return note;
    });
  }

  _announceDone(task) {
    if (this.announcedDone.has(task.id)) return;
    this.announcedDone.add(task.id);
    this._emit(AssistantEvents.TASK_COMPLETED, { task });
  }

  _inState(state) {
    return [...this.tasks.values()].filter((task) => task.state === state);
  }

  _change(taskId, changes) {
    const task = this.tasks.get(taskId);
    if (!task) throw new Error(`No task ${taskId}`);
    const changed = task.with(changes);
    this.tasks.set(taskId, changed);
    return changed;
  }
}

module.exports = FakeAssistantTaskStore;
