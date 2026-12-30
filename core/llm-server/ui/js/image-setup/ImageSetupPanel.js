import Dom from '../dom/Dom.js';
import ModelList from '../models/ModelList.js';
import ResonantView from '../resonant/ResonantView.js';
import ImageDefaultsCard from './ImageDefaultsCard.js';
import ImageModelActions from './ImageModelActions.js';
import ImageModelsCard from './ImageModelsCard.js';
import ImageRuntimesCard from './ImageRuntimesCard.js';
import ImageSetupStore from './ImageSetupStore.js';
import CivitaiModal from './CivitaiModal.js';
import HfImageModal from './HfImageModal.js';
import ImageSearchSources from './ImageSearchSources.js';
import ModelBrowserWindows from '../model-browser/ModelBrowserWindows.js';
import ImportModelModal from './ImportModelModal.js';
import LoraModal from './LoraModal.js';

export default class ImageSetupPanel {
  static NO_API = 'Image server is not available in this build.';

  static BODY_IDS = ['imageDefaultsBody', 'imageRuntimesBody', 'imageModelsBody'];

  constructor(opts) {
    const options = opts || {};
    this._getRoot = options.getApi || (() => window.llmDiagAPI);
    this.modelList = options.modelList || ModelList;
    this.store = new ImageSetupStore(() => this.api(), () => this._getRoot());
    this.defaultsCard = new ImageDefaultsCard(this);
    this.runtimesCard = new ImageRuntimesCard(this);
    this.modelsCard = new ImageModelsCard(this);
    this.actions = new ImageModelActions(this);
    this.importModal = new ImportModelModal(this);
    this.civitaiModal = new ModelBrowserWindows((onClosed) => new CivitaiModal(this, { onClosed }));
    this.hfImageModal = new ModelBrowserWindows((onClosed) => new HfImageModal(this, { onClosed }));
    this._searchSource = ImageSearchSources.CIVITAI;
    this.loraModal = new LoraModal(this);
    this._booted = false;
  }

  hasApi() {
    const root = this._getRoot();
    return !!(root && root.image && root.image.getEnabled);
  }

  api() {
    return this._getRoot().image;
  }

  root() {
    return this._getRoot();
  }

  openModelSearch({ source = this._searchSource, query = '' } = {}) {
    if (!this.hasApi()) return;
    this._searchSource = source;
    const windows = source === ImageSearchSources.HUGGING_FACE ? this.hfImageModal : this.civitaiModal;
    windows.open({ query, sources: true });
  }

  switchModelSearch(searchWindow, source) {
    const state = searchWindow.view.state;
    if (!source || source === state.source) return;
    const query = state.query;
    searchWindow.close();
    this.openModelSearch({ source, query });
  }

  openExternal(url) {
    const root = this._getRoot();
    if (root && root.openExternal && /^https?:/i.test(String(url || ''))) root.openExternal(url);
  }

  async openInTab(url) {
    const root = this._getRoot();
    if (!/^https?:/i.test(String(url || ''))) return;
    const opened = root && root.liveApi && root.liveApi.openTab ? await root.liveApi.openTab({ url }).catch(() => null) : null;
    if (!opened || !opened.success) this.openExternal(url);
  }

  async open() {
    if (!this.hasApi()) { this._paintNoApi(); return; }
    if (!this._booted) { this._booted = true; this._wireEvents(); this._wireRefreshButton(); }
    await this.refreshAll();
    await this._showSetupFocus();
  }

  async focusModel(modelId, dialog = null) {
    await this.refreshModels();
    if (!modelId || !(await this.modelsCard.focus(modelId))) return;
    await this.actions.openDialog(modelId, dialog);
  }

  async _showSetupFocus() {
    let reply = null;
    try { reply = this.api().takeSetupFocus ? await this.api().takeSetupFocus() : null; } catch (_) { reply = null; }
    const focus = reply && reply.success !== false ? reply.focus : null;
    if (!focus) return;
    if (focus.modelId) await this.focusModel(focus.modelId, focus.dialog);
    else this.modelsCard.reveal();
  }

  async refreshAll() {
    const s = this.store;
    await Promise.all([
      s.loadEnabled(), this.refreshRuntimes(), this.refreshModels(),
      s.loadCatalog(), s.loadDefaults(), this.refreshServer(), s.loadVram(),
    ]);
    this.defaultsCard.paint();
    this.runtimesCard.paint();
    this.modelsCard.paint();
  }

  reload(what) {
    const loaders = {
      enabled: () => this.store.loadEnabled(),
      defaults: () => this.store.loadDefaults(),
      server: () => this.store.loadServer(),
      catalog: () => this.store.loadCatalog(),
      vram: () => this.store.loadVram(),
    };
    return loaders[what]();
  }

  async refreshRuntimes(opts) {
    await this.store.loadRuntimes(opts);
    this.runtimesCard.paint();
    this.runtimesCard.refreshUpdateInfo();
  }

  async refreshModels() {
    await this.store.loadModels();
    this.modelsCard.paint();
  }

  async refreshServer() {
    await this.store.loadServer();
    this.defaultsCard.paint();
  }

  async refreshModelsAndDefaults() {
    await Promise.all([this.refreshModels(), this.store.loadDefaults()]);
    this.defaultsCard.paint();
  }

  _paintNoApi() {
    for (const id of ImageSetupPanel.BODY_IDS) {
      const body = Dom.byId(id);
      if (!body) continue;
      body.className = '';
      new ResonantView({ markup: '<span res="notice"></span>', state: { notice: ImageSetupPanel.NO_API } }).mount(body);
    }
  }

  _wireEvents() {
    const api = this.api();
    api.onRuntimeEvent((evt) => this.runtimesCard.onRuntimeEvent(evt));
    api.onModelEvent((evt) => this.modelsCard.onModelEvent(evt));
    api.onServerEvent((evt) => { if (evt && evt.type === 'state-change') this.refreshServer(); });
  }

  _wireRefreshButton() {
    const button = Dom.byId('reloadBtn');
    if (!button) return;
    button.addEventListener('click', () => {
      this.refreshRuntimes({ force: true }).then(() => this.defaultsCard.paint()).catch(() => {});
    });
  }
}
