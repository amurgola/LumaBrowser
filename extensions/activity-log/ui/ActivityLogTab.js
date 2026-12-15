import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import ActivityLogMarkup from './ActivityLogMarkup.js';
import CallerListView from './CallerListView.js';
import EntryListView from './EntryListView.js';
import EntryDetailView from './EntryDetailView.js';

export default class ActivityLogTab {
  static CHANNEL = 'ext.activity-log';

  static SAVE_DELAY_MS = 500;

  static SEARCH_DELAY_MS = 200;

  static STATUS_RESET_MS = 3500;

  static IDLE_STATUS = 'Changes save automatically.';

  static ENTRY_LIMIT = 200;

  static DEFAULT_SETTINGS = { enabled: false, enabledCallers: {}, retentionDays: 7, retentionMaxRows: 10000 };

  static CLEAR_PROMPT = 'Clear all activity log entries? This cannot be undone.';

  constructor() {
    this._ipc = null;
    this._container = null;
    this._view = null;
    this._settings = null;
    this._callers = [];
    this._selectedId = null;
    this._saveTimer = null;
    this._searchTimer = null;
    this._statusTimer = null;
  }

  async activate(context) {
    this._ipc = context.ipcBridge;
    this._container = this._registerTab(context.slotManager);
    if (!this._container) {
      console.error('activity-log: failed to register settings tab');
      return;
    }
    this._view = this._buildView().mount(this._container);
  }

  deactivate() {
    clearTimeout(this._statusTimer);
    clearTimeout(this._saveTimer);
    clearTimeout(this._searchTimer);
    this._container = null;
    this._view = null;
    this._callers = [];
  }

  async onShow() {
    await this.loadSettings();
    await this.loadCallers();
    await this.loadEntries();
  }

  async loadSettings() {
    this._settings = await this._fetchSettings();
    this._fillSettings();
  }

  async loadCallers() {
    try {
      this._callers = await this._invoke('getCallers');
    } catch (err) {
      console.error('activity-log: getCallers failed:', err);
      this._callers = [];
    }
    this._showCallers();
    this._showFilterOptions();
  }

  async saveSettings() {
    clearTimeout(this._saveTimer);
    const result = await this._invoke('setSettings', this._settingsPatch());
    if (result.success) {
      this._settings = result.settings;
      this._flashStatus('Saved.');
      this._showCallers();
    } else {
      this._flashStatus('Save failed: ' + (result.error || 'unknown'));
    }
  }

  async loadEntries() {
    const response = await this._invoke('getEntries', this._entryFilter());
    if (!response.success) {
      this._view.set({ entries: [], listError: true, listErrorText: `Error: ${response.error || 'unknown'}` });
      return;
    }
    const entries = response.entries || [];
    this._view.set({ entries: entries.map((entry) => EntryListView.row(entry, this._selectedId)), listError: false, listErrorText: '' });
  }

  async selectEntry(id) {
    this._selectedId = id;
    for (const row of this._view.state.entries) row.selected = row.id === id;
    this._view.set({ detail: EntryDetailView.loading() });
    const response = await this._invoke('getEntry', id);
    this._view.set({ detail: response.success && response.entry ? EntryDetailView.entry(response.entry) : EntryDetailView.error() });
  }

  _registerTab(slotManager) {
    return slotManager.register('settings-tab', 'activity-log', ActivityLogMarkup.SETTINGS_HTML, {
      label: 'Activity Log',
      tabId: 'activity-log',
      onActivate: () => this.onShow(),
    });
  }

  _buildView() {
    return new ResonantView({
      templates: { ...CallerListView.TEMPLATES, ...EntryListView.TEMPLATES, ...EntryDetailView.TEMPLATES },
      state: {
        enabled: false, retentionDays: '', retentionRows: '', statusText: ActivityLogTab.IDLE_STATUS,
        callerCountText: CallerListView.countText([]), callers: [], callerOptions: [],
        filterCaller: '', filterResult: '', filterSearch: '',
        entries: [], listError: false, listErrorText: '', detail: EntryDetailView.none(),
      },
      handlers: {
        saveSettings: () => this.saveSettings(),
        saveSoon: () => this._saveSoon(),
        refreshCallers: () => this._refreshCallers(),
        clearAll: () => this._clearAll(),
        loadEntries: () => this.loadEntries(),
        searchSoon: () => this._searchSoon(),
        selectEntry: (row) => this.selectEntry(row.id),
        toggleCaller: (row) => this._setCaller(row),
      },
    });
  }

  _saveSoon() {
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => this.saveSettings(), ActivityLogTab.SAVE_DELAY_MS);
  }

  _searchSoon() {
    if (this._searchTimer) clearTimeout(this._searchTimer);
    this._searchTimer = setTimeout(() => this.loadEntries(), ActivityLogTab.SEARCH_DELAY_MS);
  }

  async _refreshCallers() {
    await this.loadCallers();
    await this.loadEntries();
  }

  _invoke(channel, ...args) {
    return this._ipc.invoke(`${ActivityLogTab.CHANNEL}.${channel}`, ...args);
  }

  async _fetchSettings() {
    try {
      return await this._invoke('getSettings');
    } catch (err) {
      console.error('activity-log: getSettings failed:', err);
      return { ...ActivityLogTab.DEFAULT_SETTINGS, enabledCallers: {} };
    }
  }

  _fillSettings() {
    this._view.set({
      enabled: !!this._settings.enabled,
      retentionDays: this._settings.retentionDays ?? 7,
      retentionRows: this._settings.retentionMaxRows ?? 10000,
    });
  }

  _showCallers() {
    this._view.set({ callers: CallerListView.rows(this._callers, this._settings), callerCountText: CallerListView.countText(this._callers) });
  }

  _showFilterOptions() {
    const current = this._view.state.filterCaller;
    const listed = this._callers.some((caller) => caller.caller === current);
    this._view.set({ callerOptions: CallerListView.options(this._callers), filterCaller: listed ? current : '' });
  }

  _settingsPatch() {
    const state = this._view.state;
    return {
      enabled: state.enabled === true,
      retentionDays: Number(state.retentionDays) || 0,
      retentionMaxRows: Number(state.retentionRows) || 0,
    };
  }

  async _setCaller(row) {
    const value = row.checked === true;
    const result = await this._invoke('setSettings', { enabledCallers: { [row.caller]: value } });
    if (result.success) {
      this._settings = result.settings;
      this._flashStatus(`Caller "${row.caller}" ${value ? 'enabled' : 'disabled'}.`);
    } else {
      this._flashStatus('Update failed: ' + (result.error || 'unknown'));
      row.checked = !value;
    }
  }

  async _clearAll() {
    if (!(await Dialogs.confirm(ActivityLogTab.CLEAR_PROMPT))) return;
    const result = await this._invoke('clear');
    if (result.success) {
      this._flashStatus('Cleared.');
      await this.loadEntries();
    } else {
      this._flashStatus('Clear failed: ' + (result.error || 'unknown'));
    }
  }

  _entryFilter() {
    const state = this._view.state;
    return {
      caller: state.filterCaller || undefined,
      result: state.filterResult || undefined,
      search: String(state.filterSearch || '').trim() || undefined,
      limit: ActivityLogTab.ENTRY_LIMIT,
    };
  }

  _flashStatus(message) {
    this._view.set({ statusText: message });
    clearTimeout(this._statusTimer);
    this._statusTimer = setTimeout(() => { if (this._view) this._view.set({ statusText: ActivityLogTab.IDLE_STATUS }); }, ActivityLogTab.STATUS_RESET_MS);
  }
}
