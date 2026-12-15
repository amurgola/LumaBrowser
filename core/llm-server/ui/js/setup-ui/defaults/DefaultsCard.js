import ResonantView from '../../resonant/ResonantView.js';
import CardHead from '../CardHead.js';
import TuneOpener from '../TuneOpener.js';
import FoldMemory from '../../setup/FoldMemory.js';
import DefaultModelServing from './DefaultModelServing.js';
import DefaultsCardRows from './DefaultsCardRows.js';
import DefaultsForm from './DefaultsForm.js';
import DefaultsOptions from './DefaultsOptions.js';
import DefaultsPrefs from './DefaultsPrefs.js';
import DefaultsRows from './DefaultsRows.js';
import DefaultsTemplates from './DefaultsTemplates.js';
import GroupRouterHint from './GroupRouterHint.js';
import HelperModelHint from './HelperModelHint.js';
import MoreSettingsChips from './MoreSettingsChips.js';
import SaveNote from './SaveNote.js';
import WritingHelpRows from './WritingHelpRows.js';

export default class DefaultsCard {
  static MARKUP = '<div class="luma-error" res="error" res-display="error"></div>'
    + `<div class="defaults-save-note stopped" role="status" res-display="stopped">${SaveNote.STOPPED_TEXT}</div>`
    + '<div class="setting-list" res="topRows" res-use="setting" res-use-by="kind" res-container></div>'
    + '<details class="setup-fold" data-fold-key="llm.more" res-display="!error" res-attr="{ open: moreOpen }">'
    + '<summary><span class="setup-fold-title">More settings</span><span class="setup-fold-meta" res="moreChips" res-use="foldChip" res-container></span></summary>'
    + '<div class="setup-fold-body" res="moreRows" res-use="setting" res-use-by="kind" res-container></div></details>';

  static SHARED_CONTROLS = ['defaultModelSelect', 'defaultContextSelect', 'defaultReasoningEffort', 'defaultGroupRouter',
    'defaultGroupRouterPin', 'defaultHelperModel', 'defaultHelperModelSelect', 'defaultHelperContext'];

  static HINT_ROWS = { defaultGroupRouter: 'router', defaultHelperModel: 'helper' };

  constructor(ctx, { writingHelp = new WritingHelpRows() } = {}) {
    this._ctx = ctx;
    this.rows = ctx.rows;
    this.prefs = ctx.prefs;
    this._hints = { router: new GroupRouterHint(ctx), helper: new HelperModelHint(ctx) };
    this._hintText = {};
    this._writingHelp = writingHelp;
    this._head = new CardHead(ctx.doc, 'defaultsPill');
    this._saveNote = new SaveNote(this._head, (shown) => this._set({ stopped: shown }));
    this._tune = new TuneOpener(ctx);
    this._view = null;
    this._renderedForm = null;
    this._followOutsideChanges();
  }

  async render() {
    const api = this._ctx.api;
    if (!api || !api.getDefaults) { this._error('Defaults API not available.'); return; }
    const defaults = await api.getDefaults();
    await this._ensureScan();
    await this.prefs.load(api);
    await this._writingHelp.load();
    this.renderView(defaults);
  }

  renderView(defaults) {
    this._ctx.lastDefaults = defaults;
    const view = this._cardView(defaults);
    this._paintPill(view);
    this._draw(view);
    this._refreshHints();
    this._renderedForm = DefaultsForm.read(this._values());
    this._ctx.cards.fitTest.refresh();
    this._ctx.cards.models.updateInstalledSummary();
    const runtimes = this._ctx.cards.runtimes;
    if (runtimes && typeof runtimes.publishStatus === 'function') runtimes.publishStatus();
  }

  async onChange() {
    const patch = DefaultsForm.changes(this._renderedForm, DefaultsForm.read(this._values()));
    if (!Object.keys(patch).length) return;
    const res = await this._ctx.api.setDefaults(patch);
    if (!(res && res.success)) return;
    if ('modelPath' in patch) await this._refreshFrameworks();
    this.renderView(res.defaults);
    this.showSaveNote(!!res.serverStopped);
  }

  showSaveNote(serverStopped) {
    this._saveNote.show(serverStopped);
  }

  settled() {
    this._head.flush();
    if (!this._view) return Promise.resolve();
    this._view.flush();
    return this._view.settled();
  }

  _cardView(defaults) {
    const ctx = this._ctx;
    const serving = DefaultModelServing.of(defaults, ctx.frameworks, ctx.runtimes);
    return {
      defaults,
      prefs: this.prefs,
      models: ctx.library.choices(),
      fit: (path) => ctx.ctxFit.summary(path),
      runsOn: serving.runsOn,
      ready: !!(defaults.modelPath && serving.runtimeId),
      routerAvailable: !!ctx.api.getGroupRouterStatus,
      helperAvailable: !!ctx.api.getHelperModelStatus,
      writingHelp: this._writingHelp,
    };
  }

  _draw(view) {
    const moreRows = DefaultsCardRows.more(this.rows, view);
    this._carryHints(moreRows);
    this._mounted().set({
      error: '',
      stopped: false,
      topRows: DefaultsCardRows.top(this.rows, view),
      moreChips: MoreSettingsChips.labels(view.defaults, view.prefs),
      moreRows,
    });
  }

  _mounted() {
    if (this._view) return this._view;
    const body = this._ctx.doc.getElementById('defaultsBody');
    body.className = '';
    this._view = new ResonantView({
      markup: DefaultsCard.MARKUP,
      templates: DefaultsTemplates.TEMPLATES,
      state: { error: '', stopped: false, topRows: [], moreOpen: FoldMemory.isOpen('llm.more'), moreChips: [], moreRows: [] },
      handlers: this.rows.handlers({
        find: (id) => DefaultsRows.find(this._lists(), id),
        onChange: (row) => this._onRowChange(row),
        onTune: (row) => this._tune.open(row.tuneRef, this._modelLabel()),
      }),
    }).mount(body);
    return this._view;
  }

  _set(values) {
    if (this._view) this._view.set(values);
  }

  _lists() {
    return this._view ? [this._view.state.topRows, this._view.state.moreRows] : [];
  }

  _values() {
    return DefaultsRows.values(this._lists());
  }

  _modelLabel() {
    const row = DefaultsRows.find(this._lists(), 'defaultModelSelect');
    if (!row) return '';
    const flat = row.options.flatMap((option) => option.options || [option]);
    const picked = flat.find((option) => option.value === row.value);
    return picked ? picked.label : '';
  }

  _onRowChange(row) {
    if (DefaultsCard.SHARED_CONTROLS.includes(row.id)) { this.onChange(); return; }
    if (this._writingHelp.owns(row)) {
      this._writingHelp.change(row, (saved) => {
        this.renderView(this._ctx.lastDefaults);
        if (saved) this.showSaveNote(false);
      });
      return;
    }
    const own = this._ownSaves()[row.id];
    if (own) own(row);
  }

  _ownSaves() {
    const api = this._ctx.api;
    const prefs = this.prefs;
    const redraw = () => this.renderView(this._ctx.lastDefaults);
    return {
      defaultVramWarning: async (row) => {
        if (!api.setVramWarning) return;
        prefs.vramWarning = row.checked === true;
        try { await api.setVramWarning(prefs.vramWarning); } catch (_) {}
        redraw();
      },
      defaultUnloadOnVramPressure: async (row) => {
        if (!api.setUnloadOnVramPressure) return;
        prefs.unloadOnVramPressure = row.checked === true;
        try { await api.setUnloadOnVramPressure(prefs.unloadOnVramPressure); } catch (_) {}
        redraw();
      },
      defaultGpuHeadroom: async (row) => {
        const gib = Number(row.value);
        if (!api.setGpuHeadroom || !(gib > 0)) return;
        try {
          const r = await api.setGpuHeadroom(gib * DefaultsOptions.GIB);
          if (r && r.success) prefs.gpuHeadroomBytes = Number(r.bytes);
        } catch (_) {}
        redraw();
      },
      defaultAutoUnload: async (row) => {
        if (!api.setAutoUnloadMs) return;
        prefs.autoUnloadMs = row.checked ? DefaultsPrefs.AUTO_UNLOAD_MS : 0;
        try { await api.setAutoUnloadMs(prefs.autoUnloadMs); } catch (_) {}
        redraw();
      },
      defaultToolApproval: async (row) => {
        if (!api.setApprovalPolicy) return;
        prefs.approvalPolicy = row.value;
        try {
          await api.setApprovalPolicy(row.value);
          redraw();
          this.showSaveNote(false);
        } catch (_) {}
      },
    };
  }

  _carryHints(moreRows) {
    for (const id of Object.keys(DefaultsCard.HINT_ROWS)) {
      const row = DefaultsRows.find([moreRows], id);
      if (row && this._hintText[id]) row.hint = this._hintText[id];
    }
  }

  _refreshHints() {
    for (const [id, name] of Object.entries(DefaultsCard.HINT_ROWS)) {
      const drawn = !!DefaultsRows.find(this._lists(), id);
      this._hints[name].refresh(drawn ? (text) => this._writeHint(id, text) : null);
    }
  }

  _writeHint(id, text) {
    this._hintText[id] = text;
    const row = DefaultsRows.find(this._lists(), id);
    if (row) row.hint = text;
  }

  async _ensureScan() {
    if (this._ctx.library.scan) return;
    try {
      const r = await this._ctx.api.getModelsView();
      if (r && r.success) this._ctx.library.scan = r.scan;
    } catch (_) {}
  }

  _followOutsideChanges() {
    const api = this._ctx.api;
    if (!api || typeof api.onServerEvent !== 'function') return;
    api.onServerEvent(async (event) => {
      if (!event || event.type !== 'defaults-changed' || !this._ctx.lastDefaults) return;
      const defaults = event.payload && event.payload.defaults;
      if (!defaults) return;
      const servingChanged = await this._refreshFrameworks();
      if (!servingChanged && JSON.stringify(defaults) === JSON.stringify(this._ctx.lastDefaults)) return;
      this.renderView(defaults);
    });
  }

  async _refreshFrameworks() {
    const runtimes = this._ctx.cards.runtimes;
    if (!runtimes || typeof runtimes.refreshFrameworks !== 'function') return false;
    try { return await runtimes.refreshFrameworks(); } catch (_) { return false; }
  }

  _paintPill(view) {
    if (view.ready) { this._head.pill('Ready', 'ok'); return; }
    this._head.pill(view.runsOn && view.runsOn.missing ? 'Framework not installed' : 'Set defaults to enable chat', 'warn');
  }

  _error(text) {
    this._mounted().set({ error: text, topRows: [], moreRows: [], moreChips: [] });
  }
}
