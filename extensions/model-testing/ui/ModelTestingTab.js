import Stylesheet from '../../../core/llm-server/ui/js/dom/Stylesheet.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SetupInvoke from '../../../core/llm-server/ui/js/setup-ui/extensions/SetupInvoke.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import TestReportCard from './TestReportCard.js';

export default class ModelTestingTab {
  static TAB_ID = 'model-testing';
  static CSS_ID = 'mt-css';
  static CSS_HREF = '/llm-ui/ext/model-testing/setup-ui.css';
  static POLL_MS = 1000;
  static RAW_URL_TTL_MS = 5000;
  static DEFAULT_MODEL_NOTE = 'A model other than your default is loaded for the run, and your default is put back when the run ends.';
  static ROUTER_LABELS = { off: 'Off', on: 'On', both: 'Both, off then on (every test runs twice)' };
  static ROUTER_NOTE = 'The tool router is the small model that picks tool groups for each message. Each test keeps one result with it on and one with it off, and your own setting is put back when the run ends.';
  static ROUTER_DOWNLOAD_NOTE = ' Its model (about 640 MB) is downloaded the first time it is on.';

  static MARKUP = '<div class="luma-error" res="loadError" res-display="loadError"></div>'
    + '<div res-display="!loadError">'
    + '<div class="luma-head"><p class="luma-sub">Test what a downloaded model can do. Pick a model and the tests to run; '
    + 'each test keeps its latest results per model.</p></div>'
    + '<div class="luma-empty" res-display="noModels">No downloaded chat models yet. Download one from the LLM tab in Setup, then come back.</div>'
    + '<div res-display="!noModels">'
    + '<div class="mt-panel">'
    + '<label class="luma-field"><span>Model</span>'
    + '<select data-mt-model res="selectedPath" res-options="modelOptions" res-onchange="res.pickModel" res-attr="{ disabled: running }"></select></label>'
    + '<label class="luma-field"><span>Tool router</span>'
    + '<select data-mt-router res="routerChoice" res-options="routerOptions" res-onchange="res.pickRouter" res-attr="{ disabled: running }"></select></label>'
    + '<div class="mt-note" res="routerNote"></div>'
    + '<div class="mt-suites"><div class="luma-field-label">Tests</div><div res="suites" res-use="mtSuite"></div></div>'
    + '<div class="mt-run" data-mt-run>'
    + '<div class="mt-run-slot" res-display="running">' + UiParts.button({ label: 'Cancel', on: 'cancel', tone: 'danger' }) + '</div>'
    + '<div class="mt-run-slot" res-display="running">' + UiParts.progress('progressPercent', { indeterminateExpr: 'progressIndeterminate' }) + '</div>'
    + '<span class="mt-run-where" res="whereText" res-display="running"></span>'
    + '<div class="mt-run-slot" res-display="!running">' + UiParts.button({ label: 'Run tests', on: 'start', tone: 'primary', attrs: 'disabled: !!startBlocked, title: startBlocked || null' }) + '</div>'
    + '<span class="mt-note" res-display="!running">' + ModelTestingTab.DEFAULT_MODEL_NOTE + '</span>'
    + '</div>'
    + '<div data-mt-notice><div class="luma-error" res="notice" res-display="notice"></div></div>'
    + '</div>'
    + '<div class="mt-results" res="reports" res-use="mtReport" res-container></div>'
    + '</div></div>';

  static SUITE = '<label class="luma-check mt-suite">'
    + '<input type="checkbox" res-prop="checked" res-onchange="res.tick" res-attr="{ disabled: running, \'data-mt-suite\': id }">'
    + '<span class="mt-suite-main"><span class="mt-suite-name" res-prop="label"></span>'
    + '<span class="mt-suite-desc" res-prop="description"></span>'
    + '<span class="mt-suite-meta" res-prop="meta"></span></span>'
    + UiParts.badge('badgeText', 'badgeTone') + '</label>';

  static register(win) {
    if (!win.LumaSetupExt) {
      console.error('[model-testing] LumaSetupExt not present');
      return;
    }
    let tab = null;
    let justMounted = false;
    win.LumaSetupExt.registerTab({
      id: ModelTestingTab.TAB_ID,
      label: 'Model testing',
      mount: (el, api) => { tab = new ModelTestingTab(el, api); tab.mount(); justMounted = true; },
      onShow: () => {
        if (justMounted) { justMounted = false; return; }
        if (tab) tab.refresh();
      },
    });
  }

  constructor(el, api) {
    this._el = el;
    this._inv = SetupInvoke.unwrapping(api);
    this._state = null;
    this._live = null;
    this._checked = null;
    this._pollTimer = null;
    this._view = new ResonantView({
      markup: ModelTestingTab.MARKUP,
      templates: { mtSuite: ModelTestingTab.SUITE, ...TestReportCard.templates() },
      state: {
        loadError: '', noModels: false, selectedPath: '', modelOptions: [], routerChoice: '', routerOptions: [],
        routerNote: '', suites: [], reports: [], running: false,
        progressPercent: 0, progressIndeterminate: true, whereText: '', startBlocked: '', notice: '',
      },
      handlers: {
        pickModel: () => this._pickModel(),
        pickRouter: () => this._showRouterNote(),
        tick: () => this._showStart(),
        start: () => this.startRun(),
        cancel: () => this.cancelRun(),
        download: (report) => this.downloadRaw(report.suiteId, report.toolRouter),
      },
    });
  }

  mount() {
    Stylesheet.link(ModelTestingTab.CSS_ID, ModelTestingTab.CSS_HREF);
    this._el.classList.add('luma-setup');
    this._view.mount(this._el);
    return this.refresh();
  }

  settled() {
    return this._view.settled();
  }

  async refresh() {
    try {
      this._state = await this._inv('state');
    } catch (e) {
      this._view.set({ loadError: 'Failed to load model testing: ' + e.message });
      return;
    }
    this._live = this._state.run.running ? this._state.run.live : null;
    this._settleSelection();
    this._show();
    this._schedulePoll();
  }

  async startRun() {
    const { selectedPath, routerChoice } = this._view.state;
    const suiteIds = this._checkedIds();
    if (this._live || !selectedPath || !suiteIds.length) return;
    this._view.set({ notice: '' });
    this._live = { modelPath: selectedPath, suiteIds, suiteId: null, server: null, router: null, total: 0, done: 0, taskId: null, group: null };
    this._showRun();
    this._schedulePoll();
    let result;
    try { result = await this._inv('run', { modelPath: selectedPath, suiteIds, toolRouter: routerChoice }); } catch (e) { result = { success: false, error: e.message }; }
    if (!result.success) this._view.set({ notice: result.error || 'The run failed.' });
    await this.refresh();
  }

  async cancelRun() {
    try { await this._inv('cancel'); } catch (_) {}
  }

  async downloadRaw(suiteId, toolRouter = null) {
    try {
      const res = await this._inv('raw', { suiteId, toolRouter });
      if (!res.success) throw new Error(res.error || 'Raw results are no longer available.');
      ModelTestingTab._saveJson(res.raw);
    } catch (e) {
      this._view.set({ notice: e.message });
      await this.refresh();
    }
  }

  _settleSelection() {
    const models = this._state.models;
    let selectedPath = this._view.state.selectedPath;
    if (this._live && this._live.modelPath) selectedPath = this._live.modelPath;
    if (!models.some((model) => model.path === selectedPath)) {
      const fallback = models.find((model) => model.current) || models[0];
      selectedPath = fallback ? fallback.path : '';
    }
    if (!this._checked) this._checked = new Set(ModelTestingTab._ticksAtFirst(this._state.suites));
    this._view.set({
      loadError: '',
      noModels: !models.length,
      modelOptions: models.map((model) => ({ value: model.path, label: ModelTestingTab._modelName(model) + (model.current ? ' (default)' : '') })),
      selectedPath,
      routerOptions: this._routerOptions(),
      routerChoice: this._routerChoice(),
    });
    this._showRouterNote();
  }

  static _ticksAtFirst(suites) {
    const quick = suites.filter((suite) => suite.quick);
    return (quick.length ? quick : suites).map((suite) => suite.id);
  }

  _routerOptions() {
    const current = this._state.toolRouter.current;
    return Object.entries(ModelTestingTab.ROUTER_LABELS)
      .map(([value, label]) => ({ value, label: label + (value === current ? ' (your setting)' : '') }));
  }

  _routerChoice() {
    const states = (this._live && this._live.toolRouterStates) || [];
    if (states.length) return states.length > 1 ? 'both' : states[0];
    return this._view.state.routerChoice || this._state.toolRouter.current;
  }

  _showRouterNote() {
    const needsDownload = this._view.state.routerChoice !== 'off' && !this._state.toolRouter.modelInstalled;
    this._view.set({ routerNote: ModelTestingTab.ROUTER_NOTE + (needsDownload ? ModelTestingTab.ROUTER_DOWNLOAD_NOTE : '') });
  }

  _show() {
    this._view.set({
      suites: this._state.suites.map((suite) => this._suiteRow(suite)),
      reports: this._state.suites.flatMap((suite) => this._storedFor(suite.id)
        .map((stored) => TestReportCard.row(suite, stored, this._hasRaw(suite.id, stored.toolRouter)))),
    });
    this._showRun();
  }

  _pickModel() {
    this._view.set({ notice: '' });
    this._show();
  }

  _showRun() {
    const live = this._live;
    this._view.set({ running: !!live });
    if (live) {
      this._view.set({ progressPercent: live.total ? Math.round((live.done / live.total) * 100) : 0, progressIndeterminate: !live.total, whereText: this._whereText(live) });
    }
    this._showStart();
  }

  _showStart() {
    const blocked = this._state.fitTestRunning ? 'A fit test is running' : (!this._checkedIds().length ? 'Pick at least one test' : '');
    this._view.set({ startBlocked: blocked });
  }

  _checkedIds() {
    const rows = this._view.state.suites || [];
    for (const row of rows) {
      if (row.checked) this._checked.add(row.id); else this._checked.delete(row.id);
    }
    return this._state ? this._state.suites.filter((suite) => this._checked.has(suite.id)).map((suite) => suite.id) : [];
  }

  _suiteRow(suite) {
    const stored = this._storedFor(suite.id);
    return {
      key: suite.id,
      id: suite.id,
      checked: this._checked.has(suite.id),
      label: suite.label,
      description: suite.description,
      meta: suite.taskCount + ' tasks, takes ' + suite.duration,
      badgeText: ModelTestingTab._scoreText(stored),
      badgeTone: stored.length ? TestReportCard.scoreTone(Math.min(...stored.map((one) => one.report.overall))) : 'muted',
    };
  }

  static _scoreText(stored) {
    if (!stored.length) return 'not run yet';
    if (stored.length === 1) return TestReportCard.percent(stored[0].report.overall) + ' ' + (stored[0].report.band || '');
    return stored.map((one) => (one.toolRouter ? 'router ' + one.toolRouter + ' ' : '') + TestReportCard.percent(one.report.overall)).join(' · ');
  }

  _whereText(live) {
    const suite = this._state.suites.find((s) => s.id === live.suiteId);
    const steps = [];
    if (suite && live.suiteIds && live.suiteIds.length > 1) steps.push(suite.label);
    if (live.toolRouter && (live.toolRouterStates || []).length > 1) steps.push('router ' + live.toolRouter);
    if (live.total) steps.push(live.done + '/' + live.total);
    if (live.server === 'starting') steps.push('loading the model');
    else if (live.router === 'starting') steps.push('starting the tool router');
    else if (!live.taskId) steps.push('warming up');
    else steps.push((live.group ? live.group + ' · ' : '') + live.taskId);
    return steps.join(' · ');
  }

  _storedFor(suiteId) {
    const bySuite = this._state.results[suiteId] || {};
    return bySuite[this._view.state.selectedPath] || [];
  }

  _hasRaw(suiteId, toolRouter) {
    const raw = this._state.raw;
    return !!raw && raw.modelPath === this._view.state.selectedPath
      && raw.runs.some((run) => run.suiteId === suiteId && run.toolRouter === toolRouter);
  }

  _schedulePoll() {
    clearTimeout(this._pollTimer);
    if (!this._live || !this._el.isConnected) return;
    this._pollTimer = setTimeout(() => this._poll(), ModelTestingTab.POLL_MS);
  }

  async _poll() {
    let status;
    try { status = await this._inv('status'); } catch (_) { this._schedulePoll(); return; }
    if (!status.running) { await this.refresh(); return; }
    this._live = status.live;
    this._showRun();
    this._schedulePoll();
  }

  static _modelName(model) {
    return model.label === model.stem ? model.label : model.label + ' · ' + model.stem;
  }

  static _saveJson(raw) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(raw, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = ModelTestingTab._rawFileName(raw);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), ModelTestingTab.RAW_URL_TTL_MS);
  }

  static _rawFileName(raw) {
    const stamp = String(raw.ranAt || '').replace(/[:.]/g, '-') || 'run';
    return raw.suiteId + (raw.toolRouter ? '-router-' + raw.toolRouter : '') + '-' + stamp + '.json';
  }
}
