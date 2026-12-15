import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import Clipboard from '../../../core/llm-server/ui/js/dom/Clipboard.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import RunListView from './RunListView.js';
import RunMarkdown from './RunMarkdown.js';
import RunnerModelPicker from './RunnerModelPicker.js';
import TestListView from './TestListView.js';

export default class TestHarnessRenderer {
  static EXTENSION_ID = 'ext-test-harness';

  static POLL_MS = 3000;

  static BUTTON_RESET_MS = 2000;

  static COPY_RESET_MS = 1500;

  static RUN_PAGE_SIZE = 20;

  static CLEAR_PROMPT = 'Delete all test run history?';

  constructor() {
    this._ipc = null;
    this._barView = null;
    this._settingsView = null;
    this._picker = null;
    this._pollTimer = null;
    this._resetState();
  }

  async activate(context) {
    if (this._pollTimer) this.deactivate();
    this._ipc = context.ipcBridge;
    this._mountBottomBar(context.containers.panelContainer);
    this._mountSettings(context.containers.settingsContainer);
    context.slotManager.setCallback('settings-tab', TestHarnessRenderer.EXTENSION_ID, 'onActivate', () => this._picker.populate());
    this._loadTests();
    this._loadRuns();
    this._startPolling();
  }

  deactivate() {
    if (this._pollTimer) { clearInterval(this._pollTimer); this._pollTimer = null; }
    this._barView = null;
    this._settingsView = null;
    this._resetState();
  }

  _resetState() {
    this._tests = [];
    this._runs = [];
    this._openRun = null;
  }

  _invoke(channel, ...args) {
    return this._ipc.invoke(`ext.${TestHarnessRenderer.EXTENSION_ID}.${channel}`, ...args);
  }

  _startPolling() {
    this._pollTimer = setInterval(() => {
      if (this._runs.some((r) => r.status === 'running')) this._loadRuns();
    }, TestHarnessRenderer.POLL_MS);
  }

  _mountBottomBar(container) {
    if (!container) return;
    this._barView = new ResonantView({
      templates: { ...TestListView.TEMPLATES, ...RunListView.TEMPLATES },
      state: { countText: '0 tests', statusText: '', expanded: false, tests: [], runs: [] },
      handlers: {
        toggleExpanded: () => this._toggleExpanded(),
        refresh: (item, event) => { event.stopPropagation(); this._loadTests(); this._loadRuns(); },
        clearAll: () => this._clearAllRuns(),
        action: (button) => this._runTest(button),
        toggleRun: (row) => this._toggleRunDetail(row.id),
        keepOpen: (row, event) => event.stopPropagation(),
        copyRun: (row) => this._copyRunAsMarkdown(row),
      },
    }).mount(container);
  }

  _mountSettings(container) {
    this._settingsView = container ? new ResonantView({
      state: RunnerModelPicker.initialState(),
      handlers: { clearAll: () => this._clearAllRuns(), saveModel: () => this._picker.save() },
    }).mount(container) : null;
    this._picker = new RunnerModelPicker(this._settingsView);
  }

  async _clearAllRuns() {
    if (!(await Dialogs.confirm(TestHarnessRenderer.CLEAR_PROMPT))) return;
    try {
      await this._invoke('clearAllRuns');
      this._runs = [];
      this._showRuns();
    } catch (err) {
      console.error('test-harness: clear failed:', err);
    }
  }

  _toggleExpanded() {
    if (!this._barView) return;
    const expanded = !this._barView.state.expanded;
    this._barView.set({ expanded });
    if (expanded) {
      this._loadTests();
      this._loadRuns();
    }
  }

  async _loadTests() {
    try {
      this._tests = await this._invoke('discoverTests') || [];
      if (!this._barView) return;
      this._barView.set({ tests: TestListView.rows(this._tests), countText: `${this._tests.length} test${this._tests.length !== 1 ? 's' : ''}` });
    } catch (err) {
      console.error('test-harness: failed to load tests:', err);
    }
  }

  async _loadRuns() {
    try {
      this._runs = await this._invoke('getTestRuns', TestHarnessRenderer.RUN_PAGE_SIZE, 0) || [];
      this._showRuns();
      const running = this._runs.filter((r) => r.status === 'running').length;
      if (this._barView) this._barView.set({ statusText: running > 0 ? `${running} running...` : '' });
    } catch (err) {
      console.error('test-harness: failed to load runs:', err);
    }
  }

  _showRuns() {
    if (this._barView) this._barView.set({ runs: this._runs.map((run) => RunListView.row(run, this._openRun)) });
  }

  async _runTest(button) {
    const original = button.label;
    button.disabled = true;
    button.label = 'Starting...';
    try {
      const result = await this._invoke('runTest', button.testId, button.variantId || undefined);
      if (result.success) {
        button.label = 'Running...';
        await this._loadRuns();
      } else {
        Dialogs.alert(`Failed to start test: ${result.error}`);
        button.label = original;
      }
    } catch (err) {
      console.error('test-harness: run test failed:', err);
      Dialogs.alert('Failed to start test.');
      button.label = original;
    } finally {
      button.disabled = false;
      setTimeout(() => { button.label = original; }, TestHarnessRenderer.BUTTON_RESET_MS);
    }
  }

  async _toggleRunDetail(runId) {
    if (this._openRun && this._openRun.runId === runId) {
      this._openRun = null;
      this._showRuns();
      return;
    }
    try {
      const detail = await this._invoke('getTestRunDetail', runId);
      this._openRun = { runId, detail };
      this._showRuns();
    } catch (err) {
      console.error('test-harness: failed to load run detail:', err);
    }
  }

  async _copyRunAsMarkdown(row) {
    row.copyLabel = '...';
    row.copyBusy = true;
    row.copyLabel = await this._copyRun(row.id);
    setTimeout(() => { row.copyLabel = RunListView.COPY_LABEL; row.copyBusy = false; }, TestHarnessRenderer.COPY_RESET_MS);
  }

  async _copyRun(runId) {
    try {
      const detail = await this._invoke('getTestRunDetail', runId);
      const run = this._runs.find((r) => r.id === runId);
      if (!detail || !run) return 'No data';
      await TestHarnessRenderer._copyText(RunMarkdown.format(run, detail));
      return 'Copied!';
    } catch (err) {
      console.error('test-harness: copy md failed:', err);
      return 'Error';
    }
  }

  static _copyText(text) {
    if (window.electronAPI?.copyToClipboard) return window.electronAPI.copyToClipboard(text);
    return Clipboard.copyText(text);
  }
}
