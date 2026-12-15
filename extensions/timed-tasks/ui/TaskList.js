import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import OverflowMenu from '../../ui-kit/ui/OverflowMenu.js';
import TaskRowText from './TaskRowText.js';

export default class TaskList {
  constructor(deps) {
    this._invoke = deps.invoke;
    this._runList = deps.runList;
    this._form = deps.form;
    this._reload = deps.reload;
    this._view = null;
    this._tasks = [];
    this._expandedId = null;
    this._triggering = new Set();
  }

  get expandedId() { return this._expandedId; }

  attach(view) {
    this._view = view;
    this.draw();
  }

  handlers() {
    return {
      toggleRuns: (task, event) => this._onRowClick(task, event),
      runTask: (task) => this._trigger(task.id),
      openTaskMenu: (task, event) => this._openRowMenu(event.currentTarget, task.id),
    };
  }

  render(tasks) {
    this._tasks = tasks;
    this.draw();
    if (this._expandedId) this.loadRuns(this._expandedId);
  }

  draw() {
    if (!this._view) return;
    this._view.set({ tasks: this._tasks.map((task) => this._row(task)) }).flush();
  }

  tick() {
    this.draw();
  }

  reopenRuns(taskId) {
    this._runList.resetPage(taskId);
    return this.loadRuns(taskId);
  }

  loadRuns(taskId) {
    return this._runList.load(taskId);
  }

  _row(task) {
    const dot = TaskRowText.dot(task);
    const busy = task.status === 'running' || this._triggering.has(task.id);
    return {
      key: String(task.id),
      id: task.id,
      name: String(task.name || ''),
      open: this._expandedId === task.id,
      dotClass: dot.cls,
      dotTitle: dot.title,
      paused: !task.enabled,
      runBusy: busy,
      runLabel: busy ? 'Running' : 'Run',
      meta: TaskRowText.meta(task),
      lastError: task.last_error ? String(task.last_error) : '',
      ...this._runList.fields(task.id),
    };
  }

  _onRowClick(task, event) {
    const target = event && event.target;
    if (target && target.closest && (target.closest('.luma-dockpanel-rowactions') || target.closest('.luma-dockpanel-detail'))) return;
    this._toggleRuns(task.id);
  }

  _toggleRuns(taskId) {
    this._expandedId = this._expandedId === taskId ? null : taskId;
    this.render(this._tasks);
  }

  _openRowMenu(anchor, taskId) {
    const task = this._tasks.find((t) => t.id === taskId);
    if (!task) return;
    OverflowMenu.open(anchor, [
      { label: task.enabled ? 'Pause' : 'Resume', onClick: () => this._toggleEnabled(task) },
      { label: 'Edit', onClick: () => this._form && this._form.open(task) },
      { sep: true },
      { label: 'Delete', danger: true, onClick: () => this._delete(task) },
    ]);
  }

  async _trigger(taskId) {
    this._triggering.add(taskId);
    this.draw();
    try {
      const result = await this._invoke('triggerNow', taskId);
      if (!result.success && result.error) await Dialogs.alert(`Run failed: ${result.error}`);
    } catch (err) {
      console.error('timed-tasks: trigger failed:', err);
    } finally {
      this._triggering.delete(taskId);
      this.draw();
      await this._reload();
      if (this._expandedId === taskId) await this.reopenRuns(taskId);
    }
  }

  async _toggleEnabled(task) {
    try {
      await this._invoke('updateTask', task.id, { enabled: !task.enabled });
      await this._reload();
    } catch (err) {
      console.error('timed-tasks: pause/resume failed:', err);
    }
  }

  async _delete(task) {
    const ok = await Dialogs.confirm(`Delete "${task.name}" and all of its run history?`, { okLabel: 'Delete', danger: true });
    if (!ok) return;
    try {
      const result = await this._invoke('deleteTask', task.id);
      if (result.success) await this._afterDelete(task);
      else await Dialogs.alert(`Could not delete the task: ${result.error || 'unknown error'}`);
    } catch (err) {
      console.error('timed-tasks: delete failed:', err);
    }
  }

  async _afterDelete(task) {
    if (this._form && this._form.editingId === task.id) this._form.close();
    if (this._expandedId === task.id) this._expandedId = null;
    await this._reload();
  }
}
