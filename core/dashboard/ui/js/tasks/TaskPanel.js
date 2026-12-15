import ResonantView from '../../../../llm-server/ui/js/resonant/ResonantView.js';
import TaskForm from './TaskForm.js';

export default class TaskPanel {
  static DELETE_ARM_MS = 3000;
  static RUN_LABEL = 'Run now';
  static RUNNING_LABEL = 'Running…';
  static DELETE_LABEL = 'Delete';
  static ARMED_LABEL = 'Really delete?';

  static MARKUP = '<div class="db-modal-list" res="tasks" res-use="dbTaskRow" res-empty="dbNoTasks" res-container></div>'
    + '<div class="db-task-form" res-scope></div>';

  static ROW = '<div class="db-task-row">'
    + '<div class="db-task-main">'
    + '<b res-prop="title"></b>'
    + '<span class="db-muted" res-prop="meta"></span>'
    + '<div class="db-task-prompt" res-prop="prompt"></div>'
    + '<span class="db-muted t-status" res-prop="status"></span>'
    + '</div>'
    + '<div class="db-task-actions">'
    + '<button class="db-ghost t-run" type="button" res-prop="runLabel" res-attr="{ disabled: running }" res-onclick="res.runNow"></button>'
    + '<button class="db-ghost t-toggle" type="button" res-prop="toggleLabel" res-onclick="res.toggle"></button>'
    + '<button class="db-ghost t-history" type="button" res-onclick="res.history">History</button>'
    + '<button class="db-ghost t-delete" type="button" res-prop="deleteLabel" res-onclick="res.remove"></button>'
    + '</div>'
    + '</div>';

  static EMPTY = '<p class="db-muted">No scheduled updates for this widget yet.</p>';

  constructor({ api, modal, badges, history }) {
    this._api = api;
    this._modal = modal;
    this._badges = badges;
    this._history = history;
    this._rootId = null;
    this._view = null;
  }

  async open(rootId, widgetTitle) {
    const tasks = await this._tasks(rootId);
    this._rootId = rootId;
    this._view = this._buildView(tasks.map((task) => TaskPanel._row(task)));
    this._modal.open('Scheduled updates: ' + (widgetTitle || 'Live module'), this);
    this._badges.refresh();
  }

  mount(host) {
    this._view.mount(host);
    this._view.flush();
    new TaskForm(this._api, this._rootId, () => this.refresh()).mount(host.querySelector('.db-task-form'));
  }

  unmount() {
    if (this._view && this._view.isMounted) this._view.unmount();
  }

  async refresh() {
    const view = this._view;
    const tasks = await this._tasks(this._rootId);
    if (!view.isMounted) return;
    view.set({ tasks: tasks.map((task) => TaskPanel._row(task)) });
    this._badges.refresh();
  }

  _buildView(rows) {
    return new ResonantView({
      markup: TaskPanel.MARKUP,
      templates: { dbTaskRow: TaskPanel.ROW, dbNoTasks: TaskPanel.EMPTY },
      state: { tasks: rows },
      handlers: {
        runNow: (row) => this._runNow(row),
        toggle: (row) => this._toggle(row),
        history: (row) => this._history.open(row.task),
        remove: (row) => this._delete(row),
      },
    });
  }

  async _tasks(rootId) {
    try {
      const r = await this._api.tasks.list(rootId);
      if (r && r.success) return r.tasks || [];
    } catch (_) {}
    return [];
  }

  async _runNow(row) {
    row.running = true;
    row.runLabel = TaskPanel.RUNNING_LABEL;
    const r = await this._api.tasks.runNow(row.id);
    row.running = false;
    row.runLabel = TaskPanel.RUN_LABEL;
    row.status = (r && r.success)
      ? 'Run finished. Widget data is up to date.'
      : 'Run failed: ' + ((r && r.error) || 'unknown error');
  }

  async _toggle(row) {
    await this._api.tasks.setEnabled(row.id, !row.task.enabled);
    await this.refresh();
  }

  async _delete(row) {
    if (!row.armed) {
      row.armed = true;
      row.deleteLabel = TaskPanel.ARMED_LABEL;
      setTimeout(() => { row.armed = false; row.deleteLabel = TaskPanel.DELETE_LABEL; }, TaskPanel.DELETE_ARM_MS);
      return;
    }
    await this._api.tasks.delete(row.id);
    await this.refresh();
  }

  static _row(task) {
    return {
      key: task.id,
      id: task.id,
      task,
      title: task.title,
      meta: Math.round(task.intervalMs / 60000) + ' min'
        + (task.lastStatus ? ' · last run ' + task.lastStatus : '')
        + (task.enabled ? '' : ' · paused'),
      prompt: task.prompt,
      status: '',
      running: false,
      runLabel: TaskPanel.RUN_LABEL,
      toggleLabel: task.enabled ? 'Pause' : 'Resume',
      armed: false,
      deleteLabel: TaskPanel.DELETE_LABEL,
    };
  }
}
