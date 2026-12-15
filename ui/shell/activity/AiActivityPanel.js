import AiActivityState from './AiActivityState.js';
import AiActivityRows from './AiActivityRows.js';
import AiActivityTemplates from './AiActivityTemplates.js';
import BoundElement from '../app/BoundElement.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class AiActivityPanel {
  static PANEL_ID = 'aiActivityPanel';
  static TOGGLE_ID = 'aiActivityToggle';

  constructor({ doc = document } = {}) {
    this._doc = doc;
    this._state = new AiActivityState();
    this._toggleButton = new BoundElement(AiActivityPanel.TOGGLE_ID, { doc });
    this._view = null;
    this._open = false;
    this._countText = '';
    this._timer = null;
    this._renderScheduled = false;
  }

  install() {
    const api = window.llmQueueAPI;
    if (!api) return;
    const panel = this._doc.getElementById(AiActivityPanel.PANEL_ID);
    const toggle = this._doc.getElementById(AiActivityPanel.TOGGLE_ID);
    if (!panel || !toggle) return;
    this._view = new ResonantView({
      templates: AiActivityTemplates.all(),
      state: { open: false, total: 0, groups: [] },
      handlers: { close: () => this._close() },
    }).mount(panel);
    toggle.addEventListener('click', () => this._toggle());
    this._subscribe(api);
  }

  render() {
    if (!this._view) return;
    const total = this._state.totalActive();
    this._view.set({ total, groups: AiActivityRows.groups(this._state) }).flush();
    this._drawToggle(total);
  }

  _subscribe(api) {
    const state = this._state;
    api.onTaskQueued((task) => { state.queued(task); this._scheduleRender(); });
    api.onTaskProcessing((task) => { state.processing(task); this._scheduleRender(); });
    api.onTaskCompleted((task) => { state.completed(task); this._scheduleRender(); });
    api.onQueueStats((stats) => { state.stats(stats); this._scheduleRender(); });
    api.onQueueRegistered((data) => state.ensureModel(data.modelId, data.maxConcurrency));
    const onRun = (evt, title) => { if (state.backgroundRun(evt, title)) this._scheduleRender(); };
    if (api.onSchedTaskEvent) api.onSchedTaskEvent((evt) => onRun(evt, 'Scheduled task'));
    if (window.ipcBridge && typeof window.ipcBridge.on === 'function') {
      try { window.ipcBridge.on('core.dashboard.tasks.event', (evt) => onRun(evt, 'Dashboard widget refresh')); } catch (_) {}
    }
  }

  _scheduleRender() {
    if (this._renderScheduled) return;
    this._renderScheduled = true;
    requestAnimationFrame(() => {
      this._renderScheduled = false;
      this.render();
    });
  }

  _toggle() {
    this._setOpen(!this._open);
    if (this._open) this._refreshFromSnapshot();
  }

  _close() {
    this._setOpen(false);
  }

  _setOpen(open) {
    this._open = open;
    this._view.set({ open }).flush();
    this._drawToggle(this._state.totalActive());
    if (open && !this._timer) this._timer = setInterval(() => this.render(), 1000);
    if (!open && this._timer) { clearInterval(this._timer); this._timer = null; }
  }

  _drawToggle(total) {
    if (total > 0) this._countText = String(total);
    this._toggleButton.set({ total, open: this._open, countText: this._countText });
  }

  _refreshFromSnapshot() {
    window.llmQueueAPI.getSnapshot().then((snapshot) => {
      this._state.loadSnapshot(snapshot);
      this.render();
    }).catch(() => {});
  }
}
