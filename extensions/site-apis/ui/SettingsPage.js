import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import StatusText from './StatusText.js';
import SiteCard from './SiteCard.js';
import EndpointRow from './EndpointRow.js';
import RunForm from './RunForm.js';
import RunList from './RunList.js';
import OpenEndpointDetails from './OpenEndpointDetails.js';

export default class SettingsPage {
  static NO_TABS = 'No persisted tabs. Open the site, sign in, then right-click its tab and choose Keep alive before creating a Site API.';

  static PICK_TAB = 'Pick the signed-in tab the Site API should use:';

  static PICKER_TAB = '<button type="button" class="luma-btn luma-btn--sm sapi-picker-tab" res-onclick="res.pickTab" res-attr="{ \'data-tab-id\': id }">'
    + '<span res-prop="title"></span><span class="sapi-picker-url" res-display="url" res-prop="url"></span></button>';

  constructor(root, { invoke, reload, openBuilder, getPersistedTabs }) {
    this._root = root;
    this._invoke = invoke;
    this._reload = reload;
    this._openBuilder = openBuilder;
    this._getPersistedTabs = getPersistedTabs || SettingsPage.persistedTabs;
    this._sites = [];
    this._openDetails = new OpenEndpointDetails();
    this._forms = new Map();
    this._siteActions = new SiteCard({ invoke, reload });
    this._endpointActions = new EndpointRow({ invoke, reload });
    this._runList = new RunList(invoke);
    this._view = root ? this._buildView().mount(root) : null;
  }

  get forms() { return this._forms; }

  render(sites) {
    this._sites = Array.isArray(sites) ? sites : [];
    this._openDetails.keepOnly(this._sites);
    if (!this._view) return;
    this._view.set({ summaryText: StatusText.summary(this._sites), sites: this._sites.map((site) => this._siteRow(site)) });
    this._view.flush();
    this._syncForms();
    this._loadOpenRuns();
  }

  async togglePicker() {
    if (!this._view) return;
    if (this._view.state.pickerOpen) { this.closePicker(); return; }
    let tabs = [];
    try { tabs = (await this._getPersistedTabs()) || []; } catch (_) { tabs = []; }
    this._view.set({
      pickerOpen: true,
      pickerIntro: tabs.length ? SettingsPage.PICK_TAB : SettingsPage.NO_TABS,
      pickerTabs: tabs.map((tab) => SettingsPage._tabRow(tab)),
    });
    this._view.flush();
  }

  closePicker() {
    if (!this._view) return;
    this._view.set({ pickerOpen: false, pickerTabs: [] });
    this._view.flush();
  }

  static persistedTabs() {
    if (!window.tabAPI || typeof window.tabAPI.getPersisted !== 'function') return Promise.resolve([]);
    return window.tabAPI.getPersisted();
  }

  _buildView() {
    return new ResonantView({
      templates: { ...SiteCard.TEMPLATES, sapiPickerTab: SettingsPage.PICKER_TAB },
      state: { summaryText: '', pickerOpen: false, pickerIntro: '', pickerTabs: [], sites: [] },
      handlers: {
        newSite: () => this.togglePicker().catch((err) => Dialogs.alert(err && err.message ? err.message : String(err))),
        closePicker: () => this.closePicker(),
        pickTab: (tab) => { this.closePicker(); this._openBuilder({ tabId: tab.id }); },
        openTab: (site) => this._siteActions.showTab(site),
        editSite: (site) => this._openBuilder({ siteId: site.id }),
        deleteSite: (site) => this._siteActions.remove(site),
        copyTool: (row) => this._endpointActions.copyTool(row),
        deleteEndpoint: (row) => this._endpointActions.remove(row),
        toggleRun: (row) => this._toggle(row, 'run'),
        toggleRuns: (row) => this._toggle(row, 'runs'),
      },
    });
  }

  _siteRow(site) {
    const endpoints = (site.endpoints || []).map((endpoint) => {
      const saved = this._openDetails.restore(endpoint);
      return EndpointRow.row(site, endpoint, saved ? saved.which : null);
    });
    return SiteCard.row(site, endpoints);
  }

  _toggle(row, which) {
    if (row.detail === which) {
      this._openDetails.close(row.id);
      row.detail = null;
    } else {
      this._openDetails.open(this._endpoint(row.id), which);
      row.detail = which;
    }
    this._view.flush();
    this._syncForms();
    if (row.detail === 'runs') this._loadRuns(row);
  }

  _syncForms() {
    const wanted = new Set();
    for (const row of this._endpointRows()) {
      if (row.detail !== 'run') continue;
      wanted.add(row.id);
      this._ensureForm(row);
    }
    for (const [endpointId, entry] of this._forms) {
      if (!wanted.has(endpointId)) this._dropForm(endpointId, entry);
    }
  }

  _ensureForm(row) {
    const endpoint = this._endpoint(row.id);
    const definition = OpenEndpointDetails.definition(endpoint);
    const current = this._forms.get(row.id);
    if (current && current.definition === definition && current.host.isConnected) return;
    if (current) this._dropForm(row.id, current);
    const host = this._slotOf(row.id);
    if (!host) return;
    const site = this._sites.find((candidate) => candidate.id === row.siteId);
    const form = new RunForm({ site, endpoint, invoke: this._invoke, onRan: (result, values) => this._ran(row.id, result, values) }).mount(host);
    const saved = this._openDetails.restore(endpoint);
    if (saved) form.restore(saved);
    this._forms.set(row.id, { form, definition, host });
  }

  _dropForm(endpointId, entry) {
    entry.form.unmount();
    this._forms.delete(endpointId);
  }

  _slotOf(endpointId) {
    const escaped = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(endpointId) : endpointId;
    return this._root.querySelector(`.sapi-endpoint[data-endpoint-id="${escaped}"] .sapi-run-slot`);
  }

  _ran(endpointId, result, values) {
    this._openDetails.ran(endpointId, values, result);
    this._reload();
  }

  _loadOpenRuns() {
    for (const row of this._endpointRows()) if (row.detail === 'runs') this._loadRuns(row);
  }

  async _loadRuns(row) {
    const loaded = await this._runList.load(row.id);
    row.runsState = loaded.runsState;
    row.runs = loaded.runs;
  }

  _endpointRows() {
    return this._view ? this._view.state.sites.flatMap((site) => site.endpoints) : [];
  }

  _endpoint(endpointId) {
    for (const site of this._sites) {
      const found = (site.endpoints || []).find((endpoint) => endpoint.id === endpointId);
      if (found) return found;
    }
    return null;
  }

  static _tabRow(tab) {
    return { key: String(tab.id), id: tab.id, title: tab.title || tab.url || `Tab ${tab.id}`, url: tab.url || '' };
  }
}
