import PaletteDeepLinks from '../../chat/PaletteDeepLinks.js';
import ResonantView from '../../resonant/ResonantView.js';
import UiParts from '../../templates/UiParts.js';
import ByteFormatter from '../../format/ByteFormatter.js';
import FoldMemory from '../../setup/FoldMemory.js';
import SystemStatus from '../system/SystemStatus.js';
import CardHead from '../CardHead.js';
import SetupTemplates from '../SetupTemplates.js';
import AddonModels from './AddonModels.js';
import DrafterDownloads from './DrafterDownloads.js';
import DrafterModal from './DrafterModal.js';
import LlmModelRow from './LlmModelRow.js';
import ModelDelete from './ModelDelete.js';
import ModelFrameHead from './ModelFrameHead.js';
import ModelFrameworkPin from './ModelFrameworkPin.js';
import ModelOwnSettings from './ModelOwnSettings.js';
import ModelRename from './ModelRename.js';
import ModelSearch from '../../models/ModelSearch.js';
import ModelTabs from './ModelTabs.js';
import TuneOpener from '../TuneOpener.js';
import TunedVersions from './TunedVersions.js';

export default class ModelsCard {
  static LLM_NAMESPACE = 'mlLlmRows';

  static ADDON_NAMESPACE = 'mlLlmAddon';

  static HF_URL = 'https://huggingface.co';

  static CONTROLS = '<div class="models-controls">'
    + '<input type="text" class="models-path-input" id="modelsPathInput" res="path" '
    + 'res-style="pathDefault ? \'is-default\' : \'\'" res-attr="{ placeholder: defaultPath, title: pathTitle }" '
    + 'res-onchange="res.pathChanged" res-onkeydown="res.pathKey"> '
    + UiParts.button({ label: 'Browse…', on: 'pickDir', small: true, attrs: '\'data-pick-dir\': \'\'' }) + ' '
    + '<span class="ml-contents" res-display="!pathDefault">' + UiParts.button({ label: 'Use default', on: 'resetDir', small: true, attrs: '\'data-reset-dir\': \'\'' }) + '</span> '
    + '<span class="path-hint-status" data-models-status res="statusText" res-style="statusTone"></span>'
    + '</div>';

  static LIST_NOTE = '<div class="luma-empty" res-display="unavailable"><div res="unavailableText"></div>'
    + '<div style="margin-top:6px;font-size:11.5px;color:var(--text-muted);" res-display="missing">Create the folder and drop .gguf files into it, then click Refresh.</div></div>'
    + '<div class="luma-empty" res-display="noModels">No .gguf files found under <code res="dir"></code>.</div>';

  static SOURCE_CALLOUT = '<details class="source-callout"><summary>Where models come from</summary>'
    + ' Guided setup downloads curated <code>.gguf</code> weights directly from <strong>Hugging Face</strong> public'
    + ' repositories (e.g. <code>bartowski</code>) using each file\'s official <code>/resolve/</code> download URL: no'
    + ' account or token, and no third-party mirror.'
    + '<ul><li>Downloads are <strong>resumable</strong> (a <code>.partial</code> file is kept and continued on retry) and'
    + ' land in the models directory above.</li>'
    + '<li>The <em>Advanced</em> option in Guided setup accepts any specific Hugging Face <code>.gguf</code> URL or'
    + ' <code>owner/repo/file.gguf</code>.</li>'
    + '<li>Nothing leaves your machine: these are plain HTTPS GETs to'
    + ' <button class="src-link" res-onclick="res.openHub">huggingface.co ↗</button>.</li></ul></details>';

  static ADDON_NOTE = '<div class="models-default-note"><span res="addonMeta"></span>. Contributed by extensions and bound to their own runtime. '
    + '<strong>Download &amp; set up</strong> installs that runtime if needed, fetches the file, verifies it, and registers it among the installed models.</div>';

  static TABS = '<div class="model-tabs" res-display="hasTabs"><div class="luma-tabs" role="tablist" res="tabs" res-use="modelTab" res-container></div></div>';

  static TAB = '<button type="button" role="tab" res-style="item.active ? \'active\' : \'\'" res-onclick="res.pickTab" '
    + 'res-attr="{ \'data-model-tab\': item.key, title: item.title || null, \'aria-selected\': item.active ? \'true\' : \'false\' }">'
    + '<span res-prop="label"></span><span class="model-tab-count" res-prop="countText"></span></button>';

  static MARKUP = SetupTemplates.CARD_LOADING + '<div class="luma-error" res-display="error" res="error"></div>'
    + '<div class="ml-contents" res-display="!error && !loading">'
    + '<div data-ml-chrome="top">' + ModelsCard.CONTROLS + ModelsCard.LIST_NOTE + '</div>'
    + '<details class="setup-fold" data-fold-key="llm.installedModels" data-ml-fold="installed" res-attr="{ open: installedOpen }">'
    + '<summary><span class="setup-fold-title">Installed models</span><span class="setup-fold-meta" data-ml-chrome="installed-meta">'
    + '<span class="fold-chip" res="installedCount"></span>'
    + '<span class="fold-chip is-current" title="The default model, set in the Defaults card" res-display="currentText" res="currentText"></span>'
    + '</span></summary>'
    + '<div class="setup-fold-body">'
    + ModelsCard.TABS
    + '<div data-ml-panel="installed" res-display="!addonTab">'
    + '<div class="model-row-list" data-ml-mount="llm"></div>'
    + '</div>'
    + '<div data-ml-panel="addons" res-display="addonTab">'
    + '<div data-ml-chrome="addon-top">' + ModelsCard.ADDON_NOTE + '</div>'
    + '<div class="model-row-list" data-ml-mount="llm-addon"></div>'
    + '</div>'
    + '<div data-ml-chrome="bottom">'
    + '<div class="models-default-note" style="margin-top:8px;" res-display="truncated">Scan truncated at the walk cap: point at a tighter directory to see everything.</div>'
    + ModelsCard.SOURCE_CALLOUT + '</div>'
    + '</div></details>'
    + '</div>';

  constructor(ctx, modelList) {
    this._ctx = ctx;
    this._modelList = modelList;
    this._view = null;
    this._head = null;
    this._llmCtl = null;
    this._fitPathByKey = new Map();
    this._groups = [];
    this._tab = null;
    this._addons = { shown: false, count: 0 };
    this._open = new Set();
    this.addons = new AddonModels(ctx);
    this.drafters = new DrafterDownloads(ctx);
    this.drafterModal = new DrafterModal(ctx, this.drafters);
    this.pins = new ModelFrameworkPin(ctx);
    this.rename = new ModelRename(ctx);
    this.tune = new TuneOpener(ctx);
    this.tuned = new TunedVersions(ctx, this.tune);
    this.deletes = new ModelDelete(ctx);
    this.ownSettings = new ModelOwnSettings(ctx);
    this._rows = new LlmModelRow({ ctxFit: ctx.ctxFit, ownSettings: this.ownSettings });
  }

  async render() {
    const api = this._ctx.api;
    if (!api || !api.getModelsView) { this.showError('llmDiagAPI.getModelsView is unavailable.'); return; }
    this.ownSettings.forget();
    const [res] = await Promise.all([api.getModelsView(), this._ctx.ctxFit.load(), this._loadFrameworks()]);
    if (!res || !res.success) { this.showError((res && res.error) || 'Failed to load models view'); return; }
    this._ctx.library.scan = res.scan;
    this.renderView(res.config, res.scan);
  }

  renderView(config, scan) {
    if (!this._mountedView() || !this._llmCtl) return;
    this._showPill(scan);
    SystemStatus.emit(this._ctx.doc, 'models', SystemStatus.models(config, scan));
    this._view.set({ loading: false, error: '', ...ModelsCard.directoryState(config), ...ModelsCard.noteState(scan) });
    this.updateInstalledSummary();
    this._setRows(scan && scan.available ? (scan.models || []) : []);
    this.addons.render();
    this._ctx.cards.fitTest.hydrate();
  }

  updateInstalledSummary() {
    if (!this._view) return;
    this._drawTabs();
    const curPath = this._ctx.lastDefaults && this._ctx.lastDefaults.modelPath;
    const current = this._ctx.library.find(curPath);
    this._view.set({
      installedCount: String(this._ctx.library.count()),
      currentText: current ? `In use: ${current.displayName || current.name} · ${ByteFormatter.bytes(current.totalBytes)}` : '',
    });
  }

  async reveal(path) {
    await this.render();
    const key = this._keyOfPath(path);
    if (key == null || !this._llmCtl) return null;
    this.showTab(ModelTabs.keyOfModel(this._groups, key));
    this._llmCtl.patchRow(key, { expanded: true });
    this._llmCtl.flush();
    const row = this._llmCtl.rowElement(key);
    if (!row) return null;
    PaletteDeepLinks.openFolds(row);
    PaletteDeepLinks.highlight(row);
    return row;
  }

  async applyDirChange(newDir) {
    this._status('', 'Saving…');
    const res = await this._ctx.api.setModelsDir(newDir);
    if (!res || !res.success) { this._status('bad', (res && res.error) || 'Save failed.'); return; }
    this._status('ok', newDir ? 'Saved' : 'Reverted to default');
    await this.showView(res);
  }

  async showView(res) {
    this._ctx.library.scan = res.scan;
    await this._ctx.ctxFit.load();
    this.renderView(res.config, res.scan);
    this._ctx.cards.defaults.render();
  }

  redrawRows() {
    const scan = this._ctx.library.scan;
    if (this._llmCtl) this._setRows(scan && scan.available ? (scan.models || []) : []);
  }

  refreshFitSections() {}

  showTab(key) {
    if (!this._view) return;
    this._tab = key;
    this._drawTabs();
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  static directoryState(config) {
    const cfg = config || {};
    const isDefault = !!cfg.isUsingDefault;
    return {
      path: cfg.effectivePath || '',
      pathDefault: isDefault,
      defaultPath: cfg.defaultPath || '',
      pathTitle: isDefault ? 'Default location. Type or browse to point at an existing model library.' : `Custom path. Default is ${cfg.defaultPath || ''}`,
    };
  }

  static noteState(scan) {
    const available = !!(scan && scan.available);
    return {
      unavailable: !available,
      unavailableText: available ? '' : ((scan && scan.reason) || 'Models directory unavailable.'),
      missing: !available && !!(scan && scan.missing),
      noModels: available && (scan.models || []).length === 0,
      dir: (scan && scan.dir) || '',
      truncated: available && !!scan.truncated,
    };
  }

  static pillText(scan) {
    if (scan && scan.available) {
      const n = (scan.models || []).length;
      return `${n} ${n === 1 ? 'model' : 'models'}`;
    }
    return scan && scan.reason ? 'unavailable' : 'n/a';
  }

  _keyOfPath(path) {
    for (const [key, weightsPath] of this._fitPathByKey) if (weightsPath === path) return key;
    return null;
  }

  _mountedView() {
    if (this._view && this._view.isMounted) return this._view;
    const body = this._body();
    if (!body) return null;
    body.className = '';
    this._view = new ResonantView({
      markup: ModelsCard.MARKUP,
      state: {
        loading: false, error: '', ...ModelsCard.directoryState(null), statusText: '', statusTone: '', ...ModelsCard.noteState({ available: true, models: [{}] }),
        installedCount: '0', currentText: '', addonMeta: '', tabs: [], hasTabs: false, addonTab: false,
        installedOpen: FoldMemory.isOpen('llm.installedModels'),
      },
      templates: { modelTab: ModelsCard.TAB },
      handlers: this._handlers(),
    }).mount(body);
    if (this._modelList && typeof this._modelList.mount === 'function') this._mountLists(body);
    return this._view;
  }

  _handlers() {
    return {
      pathChanged: () => this.applyDirChange(String(this._view.state.path || '').trim() || null),
      pathKey: (_item, event) => { if (event.key === 'Enter') { event.preventDefault(); event.target.blur(); } },
      pickDir: () => this._pickDir(),
      resetDir: () => { this._view.state.path = ''; this.applyDirChange(null); },
      openHub: () => this._ctx.cards.runtimeActions.trigger('open-external', null, ModelsCard.HF_URL),
      pickTab: (tab) => this.showTab(tab.key),
    };
  }

  _mountLists(body) {
    this._llmCtl = this._modelList.mount(body.querySelector('[data-ml-mount="llm"]'), ModelsCard.LLM_NAMESPACE, {
      onAction: (row, act, _event, entry) => this._onRowAction(row, act, entry),
      onChange: (_row, entry) => { if (entry && entry.kind === 'pin') this.pins.save(entry); },
    });
    this.drafters.attach(this._llmCtl);
    const addonCtl = this._modelList.mount(body.querySelector('[data-ml-mount="llm-addon"]'), ModelsCard.ADDON_NAMESPACE, {
      onAction: (row, act, event, entry) => this.addons.onAction(row, act, event, entry),
    });
    this.addons.attach(addonCtl, ({ shown, metaText, count }) => {
      this._addons = { shown, count };
      this._view.set({ addonMeta: shown ? metaText : '' });
      this._drawTabs();
    });
  }

  _onRowAction(row, act, entry) {
    if (act === 'rename') return this.rename.begin(row, this._llmCtl);
    if (act === 'rename-save') return this.rename.save(row);
    if (act === 'rename-cancel') return this.rename.cancel(row);
    if (act === ModelFrameHead.INSTALL_ACT) return this._ctx.cards.runtimeActions.trigger('install', entry.runtimeId);
    if (act === LlmModelRow.ACTS.hubPage) return ModelSearch.openLink(this._ctx.api, `${ModelsCard.HF_URL}/${entry.repo}`, true);
    if (act === LlmModelRow.ACTS.drafter) return this.drafterModal.open(row ? row.key : entry.target);
    if (act === LlmModelRow.ACTS.tune) return this.tune.open(entry.tuneRef, entry.modelLabel);
    if (act === ModelDelete.ACT) return this.deletes.run(entry.target);
    if (act === ModelOwnSettings.ACT) return this.ownSettings.run(entry);
    if (TunedVersions.owns(act)) return this.tuned.onAction(act, entry);
    return this.drafters.onAction(row, act, entry);
  }

  async _pickDir() {
    const api = this._ctx.api;
    if (!api || !api.pickModelsDir) return;
    const res = await api.pickModelsDir();
    if (!(res && res.success && !res.canceled && res.dir)) return;
    this._view.state.path = res.dir;
    this.applyDirChange(res.dir);
  }

  _status(tone, text) {
    if (this._view) this._view.set({ statusTone: tone, statusText: text });
  }

  _setRows(models) {
    this._fitPathByKey.clear();
    for (const m of models) {
      const path = LlmModelRow.weightsPath(m);
      if (path) this._fitPathByKey.set(LlmModelRow.nameKey(m), path);
    }
    this._groups = this._rows.frames(models, this._ctx.frameworks || null);
    this._drawTabs();
  }

  _drawTabs() {
    if (!this._view || !this._llmCtl) return;
    this._rememberOpen();
    const frameworks = this._ctx.frameworks || null;
    const tabs = ModelTabs.tabs(this._groups, frameworks, this._addons);
    const active = ModelTabs.pick(tabs, this._tab, this._defaultTab());
    this._view.set({ tabs: tabs.map((tab) => ({ ...tab, active: tab.key === active })), hasTabs: tabs.length > 0, addonTab: active === ModelTabs.ADDONS });
    const group = this._groups.find(({ frame }) => frame.key === active) || null;
    this._llmCtl.set(ModelTabs.rows(group, frameworks, this._open));
  }

  _defaultTab() {
    const key = this._keyOfPath(this._ctx.lastDefaults && this._ctx.lastDefaults.modelPath);
    return key == null ? null : ModelTabs.keyOfModel(this._groups, key);
  }

  _rememberOpen() {
    this._llmCtl.patchAll((row) => {
      if (row.expanded) this._open.add(row.key); else this._open.delete(row.key);
      return null;
    });
  }

  _loadFrameworks() {
    const store = this._ctx.frameworks;
    if (!store || store.view || typeof store.load !== 'function') return null;
    return Promise.resolve(store.load(this._ctx.api)).catch(() => null);
  }

  _showPill(scan) {
    if (!this._head) this._head = new CardHead(this._ctx.doc, 'modelsPill');
    this._head.pill(ModelsCard.pillText(scan), 'accent');
  }

  _body() {
    return this._ctx.doc.getElementById('modelsBody');
  }

  showLoading() {
    if (this._view) return;
    const view = this._mountedView();
    if (view) view.set({ loading: true });
  }

  showError(text) {
    const view = this._mountedView();
    if (view) view.set({ loading: false, error: text });
    SystemStatus.emit(this._ctx.doc, 'models', SystemStatus.error(text));
  }
}
