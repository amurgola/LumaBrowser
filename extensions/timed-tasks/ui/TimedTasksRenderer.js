import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import ExtensionIpc from '../../ui-kit/ui/ExtensionIpc.js';
import OverflowMenu from '../../ui-kit/ui/OverflowMenu.js';
import TaskForm from './TaskForm.js';
import TaskList from './TaskList.js';
import TaskRowText from './TaskRowText.js';
import TaskRunList from './TaskRunList.js';
import TimedTasksTemplates from './TimedTasksTemplates.js';
import TimedTasksSettingsPage from './TimedTasksSettingsPage.js';

export default class TimedTasksRenderer {
  static EXTENSION_ID = 'timed-tasks';

  static TICK_MS = 30000;

  static RELOAD_COALESCE_MS = 150;

  constructor() {
    this._active = false;
    this._resetState();
  }

  async activate(context) {
    if (this._active) this.deactivate();
    this._active = true;
    this._ipc = context.ipcBridge;
    this._invoke = ExtensionIpc.invoker(context.ipcBridge, TimedTasksRenderer.EXTENSION_ID);
    this._buildPanel(context.containers.panelContainer);
    this._settings = new TimedTasksSettingsPage(context.containers.settingsContainer, context.containers.panelContainer);
    this._registerSettingsCallback(context.slotManager);
    this._settings.loadModelLabel();
    await this._loadTasks();
    this._listenForChanges();
    this._tickTimer = setInterval(() => this._tick(), TimedTasksRenderer.TICK_MS);
  }

  deactivate() {
    if (this._tickTimer) clearInterval(this._tickTimer);
    if (this._reloadTimer) clearTimeout(this._reloadTimer);
    for (const off of this._unsubs) { try { off(); } catch (_) {} }
    OverflowMenu.close();
    this._resetState();
    this._active = false;
  }

  _resetState() {
    this._ipc = null;
    this._tasks = [];
    this._tickTimer = null;
    this._reloadTimer = null;
    this._unsubs = [];
    this._panelView = null;
    this._form = null;
    this._list = null;
    this._settings = null;
  }

  _buildPanel(root) {
    const invoke = (channel, ...args) => this._invoke(channel, ...args);
    const reload = () => this._loadTasks();
    this._form = root ? new TaskForm(root, invoke, reload) : null;
    const runList = new TaskRunList(invoke, () => this._list && this._list.draw());
    this._list = new TaskList({ invoke, runList, form: this._form, reload });
    if (!root) return;
    this._panelView = new ResonantView({
      templates: TimedTasksTemplates.TEMPLATES,
      state: { ...TaskForm.INITIAL_STATE, countText: TaskRowText.count([]), nextText: '', tasks: [] },
      handlers: { ...this._form.handlers(), ...this._list.handlers(), ...runList.handlers() },
    }).mount(root.querySelector('#ext-tt-panel') || root);
    this._form.attach(this._panelView);
    this._list.attach(this._panelView);
  }

  _registerSettingsCallback(slotManager) {
    slotManager.setCallback('settings-tab', TimedTasksRenderer.EXTENSION_ID, 'onActivate', () => {
      this._loadTasks();
      if (this._settings) this._settings.loadModelLabel();
    });
  }

  _listenForChanges() {
    if (!this._ipc || typeof this._ipc.on !== 'function') return;
    this._unsubs.push(this._ipc.on(`ext.${TimedTasksRenderer.EXTENSION_ID}.changed`, (payload) => this._onChanged(payload)));
  }

  _onChanged(payload) {
    if (this._reloadTimer) clearTimeout(this._reloadTimer);
    this._reloadTimer = setTimeout(async () => {
      this._reloadTimer = null;
      await this._loadTasks();
      const id = payload && payload.taskId;
      if (id && this._list && this._list.expandedId === id && payload.reason === 'run-finished') {
        await this._list.reopenRuns(id);
      }
    }, TimedTasksRenderer.RELOAD_COALESCE_MS);
  }

  async _loadTasks() {
    if (!this._active) return;
    try {
      this._tasks = await this._invoke('getAllTasks') || [];
      this._updateSummary();
      this._list.render(this._tasks);
      this._settings.renderSummary(this._tasks);
    } catch (err) {
      console.error('timed-tasks: failed to load tasks:', err);
    }
  }

  _tick() {
    this._updateSummary();
    if (this._list) this._list.tick();
  }

  _updateSummary() {
    if (!this._panelView) return;
    this._panelView.set({ countText: TaskRowText.count(this._tasks), nextText: TaskRowText.next(this._tasks) }).flush();
  }
}
