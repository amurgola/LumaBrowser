import ByteFormatter from '../format/ByteFormatter.js';
import Dom from '../dom/Dom.js';
import PaletteDeepLinks from '../chat/PaletteDeepLinks.js';
import FoldMemory from '../setup/FoldMemory.js';
import ModelTree from '../models/ModelTree.js';
import ResonantView from '../resonant/ResonantView.js';
import UiParts from '../templates/UiParts.js';
import UiTemplates from '../templates/UiTemplates.js';
import CardHead from '../setup-ui/CardHead.js';
import CatalogModelRow from './CatalogModelRow.js';
import DownloadDetail from './DownloadDetail.js';
import InstalledModelRow from './InstalledModelRow.js';
import Int8WeightsBlock from './Int8WeightsBlock.js';
import ModelsDirControls from './ModelsDirControls.js';
import ProgressPercent from './ProgressPercent.js';
import QuantPicker from './QuantPicker.js';
import SystemStatus from '../setup-ui/system/SystemStatus.js';

export default class ImageModelsCard {
  static SCAN_TEXT = {
    note: 'Finds SD 1.5 and SDXL checkpoints in ComfyUI, Forge, Stable Diffusion WebUI, SD.Next, Fooocus, SwarmUI and Stability Matrix. Nothing is copied: a link is placed in your models folder.',
    empty: 'No compatible checkpoints found. Installs live anywhere, so use "Choose a folder" to point at yours.',
    more: 'Use "Choose a folder" to narrow the scan.',
  };

  static IMPORT_HINT = '<details class="fit-note img-import-hint"><summary>Run a fine-tune like Pony Diffusion V6 XL?</summary>Click <strong>Import custom model</strong>: paste a direct download URL or pick a local .safetensors / .gguf file, choose the base architecture, and the app will install it like a catalog entry.</details>';

  static FOLD_CHIP = '<span class="fold-chip" res-prop="text" res-style="item.current ? \'is-current\' : \'\'"></span>';

  static MARKUP = '<div data-ml-chrome="top">'
    + '<div res="errorNotices" res-use="notice" res-container></div>'
    + ModelsDirControls.MARKUP
    + '<div class="luma-empty" res-display="noneInstalled">No models downloaded yet: pick one from the catalogue below.</div>'
    + '</div>'
    + '<details class="setup-fold" data-fold-key="image.installedModels" data-ml-fold="installed" res-attr="{ open: installedOpen }">'
    + '<summary><span class="setup-fold-title">Installed models</span>'
    + '<span class="setup-fold-meta" data-ml-chrome="installed-meta" res="installedChips" res-use="foldChip" res-container></span></summary>'
    + '<div class="setup-fold-body"><div class="model-row-list" data-ml-mount="installed"></div></div>'
    + '</details>'
    + '<details class="setup-fold" data-fold-key="image.modelCatalogue" data-ml-fold="catalog" res-attr="{ open: catalogOpen }">'
    + '<summary><span class="setup-fold-title">Catalogue</span>'
    + '<span class="setup-fold-meta" data-ml-chrome="catalog-meta" res="catalogChips" res-use="foldChip" res-container></span></summary>'
    + '<div class="setup-fold-body">'
    + '<div data-ml-chrome="cat"><div class="img-section-title"><span></span><span class="img-section-actions">'
    + UiParts.button({ label: 'Browse CivitAI', on: 'civitaiOpen', small: true, cls: 'img-import-btn', attrs: 'disabled: downloading, \'data-act\': \'civitai-open\'' })
    + ' '
    + UiParts.button({ label: '+ Import custom model', on: 'importOpen', small: true, cls: 'img-import-btn', attrs: 'disabled: downloading, \'data-act\': \'import-open\'' })
    + '</span></div></div>'
    + '<div class="model-row-list" data-ml-mount="catalog"></div>'
    + `<div data-ml-chrome="bottom">${ImageModelsCard.IMPORT_HINT}</div>`
    + '</div>'
    + '</details>';

  static TEMPLATES = { foldChip: ImageModelsCard.FOLD_CHIP };

  static ROW_WAITS = 20;
  static ROW_WAIT_MS = 25;

  constructor(panel) {
    this._panel = panel;
    this._view = null;
    this._head = null;
    this._installedCtl = null;
    this._catalogCtl = null;
    this._catalogFoldSeeded = false;
    this._dirControls = new ModelsDirControls(() => panel.api(), () => this._view.state, () => panel.refreshModels());
  }

  paint() {
    const body = Dom.byId('imageModelsBody');
    if (!body) return;
    this._ensureView(body);
    const store = this._panel.store;
    const installed = store.installedModels();
    this._paintPill(installed);
    this._view.set({
      errorNotices: ImageModelsCard._errorNotices(store.downloadError),
      ...ModelsDirControls.state(store.models && store.models.config),
      noneInstalled: installed.length === 0,
      downloading: !!store.activeDl,
    });
    this.paintInstalledMeta();
    this.paintCatalogMeta();
    this._seedCatalogFold(installed);
    this._setRows(installed);
    SystemStatus.emit(document, 'image-models',
      SystemStatus.imageModels(installed, store.models && store.models.config, store.downloadError, store.activeDl));
  }

  onModelEvent(evt) {
    if (!evt) return;
    const { type, payload } = evt;
    const store = this._panel.store;
    if (ImageModelsCard.INT8_EVENTS.has(type)) {
      this.onInt8Event(type, payload || {});
    } else if (type === 'start') {
      store.downloadError = null;
      store.activeDl = ImageModelsCard.newDownload(payload);
      this.paint();
    } else if (type === 'file-start' || type === 'download') {
      ImageModelsCard.applyProgress(store.activeDl, type, payload);
      this.patchDownloadRow();
    } else if (type === 'recipe') {
      if (store.activeDl) { store.activeDl.recipe = payload || null; this.patchDownloadRow(); }
    } else if (type === 'done' || type === 'canceled' || type === 'error') {
      if (type === 'error') store.downloadError = (payload && payload.message) || 'Download failed.';
      store.activeDl = null;
      this._panel.refreshModelsAndDefaults();
    }
  }

  static INT8_EVENTS = new Set(['int8-start', 'int8-progress', 'int8-end']);

  async focus(modelId) {
    const body = Dom.byId('imageModelsBody');
    if (!body || !this._installedCtl || !this._installedCtl.patchRow(modelId, { expanded: true })) return false;
    const row = await ImageModelsCard._renderedRow(body, modelId);
    if (!row) return false;
    PaletteDeepLinks.openFolds(row);
    PaletteDeepLinks.highlight(row);
    return true;
  }

  static async _renderedRow(body, modelId) {
    for (let attempt = 0; attempt < ImageModelsCard.ROW_WAITS; attempt++) {
      const row = ImageModelsCard.rowOf(body, modelId);
      if (row) return row;
      await new Promise((resolve) => setTimeout(resolve, ImageModelsCard.ROW_WAIT_MS));
    }
    return ImageModelsCard.rowOf(body, modelId);
  }

  reveal() {
    const card = Dom.byId('cardImageModels');
    if (!card) return;
    PaletteDeepLinks.openFolds(card);
    if (typeof card.scrollIntoView === 'function') card.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  static rowOf(body, modelId) {
    const button = Array.from(body.querySelectorAll('[data-ml-act="tune"]')).find((b) => b.dataset.id === modelId);
    return button ? button.closest('.model-row') : null;
  }

  onInt8Event(type, payload) {
    const builds = this._panel.store.int8Builds;
    if (!payload.id) return;
    if (type === 'int8-end') delete builds[payload.id];
    else builds[payload.id] = { doneBytes: payload.doneBytes || 0, totalBytes: payload.totalBytes || 0 };
    const model = this._panel.store.findModel(payload.id);
    if (model && this._installedCtl) {
      this._installedCtl.patchRow(payload.id, { dl: Int8WeightsBlock.blocks(model.id, model.int8Weights, builds[payload.id] || null) });
    }
  }

  static newDownload(payload) {
    const files = (payload && payload.files) || [];
    return {
      id: payload && payload.id, dir: payload && payload.dir, files,
      role: null, received: 0, total: 0, index: 0, totalFiles: files.length || 0,
    };
  }

  static applyProgress(dl, type, payload) {
    if (!dl) return;
    if (type === 'file-start') {
      dl.role = payload.role; dl.received = 0; dl.total = 0;
      dl.index = payload.index; dl.totalFiles = payload.total;
    } else {
      dl.role = payload.role;
      dl.received = payload.received || 0;
      dl.total = payload.total || 0;
    }
  }

  patchDownloadRow() {
    const dl = this._panel.store.activeDl;
    if (dl && this._catalogCtl) this._catalogCtl.patchRow(dl.id, { dl: DownloadDetail.blocks(dl) });
    this.paintCatalogMeta();
  }

  paintInstalledMeta() {
    if (!this._view) return;
    const store = this._panel.store;
    const installed = store.installedModels();
    const jobs = [...ImageModelsCard.jobsByModel(installed, store.defaults || {})]
      .map(([name, names]) => ImageModelsCard._chip(`job-${name}`, `${names.join(' + ')}: ${name}`, true));
    this._view.state.installedChips = [ImageModelsCard._chip('count', String(installed.length), false), ...jobs];
  }

  static jobsByModel(installed, defaults) {
    const nameOf = (id) => {
      const m = id && installed.find((x) => x.id === id);
      return m ? (m.displayName || m.label || m.id) : '';
    };
    const byName = new Map();
    for (const [job, id] of [['Generation', defaults.modelId], ['Edit', defaults.editModelId], ['Video', defaults.videoModelId]]) {
      const name = nameOf(id);
      if (name) byName.set(name, (byName.get(name) || []).concat(job));
    }
    return byName;
  }

  paintCatalogMeta() {
    if (!this._view) return;
    const store = this._panel.store;
    const installed = store.installedModels();
    const left = (store.catalog || []).filter((m) => !installed.some((x) => x.id === m.id)).length;
    const chips = [ImageModelsCard._chip('left', `${left} available`, false)];
    if (store.activeDl) {
      const pct = ProgressPercent.of(store.activeDl.received, store.activeDl.total);
      chips.push(ImageModelsCard._chip('download', `downloading${pct == null ? '' : ' ' + pct + '%'}`, true));
    }
    this._view.state.catalogChips = chips;
    this._view.state.downloading = !!store.activeDl;
  }

  static _chip(key, text, current) {
    return { key, text, current };
  }

  onQuantChange(row, quant) {
    const id = (quant && quant.target) || (row && row.key);
    const model = (this._panel.store.catalog || []).find((x) => x.id === id);
    if (!model || !this._catalogCtl || !quant) return;
    const bytes = QuantPicker.totalBytes(model, quant.value);
    this._catalogCtl.patchRow(id, { sizeText: `~${bytes ? ByteFormatter.bytes(bytes) : '?'}` });
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  _ensureView(body) {
    if (this._view && this._view.isMounted) return;
    body.className = '';
    this._view = new ResonantView({
      markup: ImageModelsCard.MARKUP,
      templates: ImageModelsCard.TEMPLATES,
      state: {
        errorNotices: [], ...ModelsDirControls.state(null), noneInstalled: false, downloading: false,
        installedChips: [], catalogChips: [],
        installedOpen: FoldMemory.isOpen('image.installedModels'), catalogOpen: FoldMemory.isOpen('image.modelCatalogue'),
      },
      handlers: {
        ...this._dirControls.handlers(),
        dismissNotice: () => { this._panel.store.downloadError = null; this.paint(); },
        importOpen: () => this._panel.importModal.open(),
        civitaiOpen: () => this._panel.civitaiModal.open(),
      },
    }).mount(body);
    this._mountLists(body);
  }

  _mountLists(body) {
    const actions = (row, act, event, btn) => this._panel.actions.handle(row, act, event, btn);
    this._installedCtl = this._panel.modelList.mount(body.querySelector('[data-ml-mount="installed"]'), 'mlImgInstalled', {
      onAction: actions,
      libraryScan: this._libraryScanOptions(),
    });
    this._catalogCtl = this._panel.modelList.mount(body.querySelector('[data-ml-mount="catalog"]'), 'mlImgCatalog', {
      onAction: actions,
      onChange: (row, quant) => this.onQuantChange(row, quant),
    });
  }

  _libraryScanOptions() {
    const api = this._panel.api();
    return {
      api,
      onRefresh: () => { this._panel.refreshModelsAndDefaults(); },
      importArgs: (m) => ({ sourcePath: m.path, name: m.name, promptStyle: m.promptStyle }),
      pickDir: async () => {
        const result = await api.pickLibraryDir();
        return (result && result.success && !result.canceled && result.dir) || null;
      },
      text: ImageModelsCard.SCAN_TEXT,
    };
  }

  _paintPill(installed) {
    if (!this._head) this._head = new CardHead(document, 'imageModelsPill');
    this._head.pill(`${installed.length} installed`, installed.length ? 'ok' : 'muted');
  }

  static _errorNotices(error) {
    return error ? [UiTemplates.notice({ kind: 'bad', text: error }, { key: 'download-error', cls: 'img-error' })] : [];
  }

  _seedCatalogFold(installed) {
    if (!this._panel.store.models || installed.length !== 0 || this._catalogFoldSeeded) return;
    this._catalogFoldSeeded = true;
    let stored = null;
    try { stored = window.localStorage.getItem(FoldMemory.PREFIX + 'image.modelCatalogue'); } catch (_) { stored = null; }
    if (stored == null) this._view.state.catalogOpen = true;
  }

  _setRows(installed) {
    const store = this._panel.store;
    if (this._installedCtl) {
      this._installedCtl.set(ImageModelsCard.treeOrder(installed).map((pos) =>
        InstalledModelRow.view(pos.item, store.defaults, !!store.activeDl, store.int8Builds[pos.item.id] || null, pos)));
    }
    const catalog = (store.catalog || []).filter((m) => !installed.some((x) => x.id === m.id));
    if (this._catalogCtl) {
      this._catalogCtl.set(ImageModelsCard.treeOrder(catalog).map((pos) => CatalogModelRow.view(pos.item, installed, store.activeDl, store.vramBytes, pos)));
    }
  }

  static treeOrder(models) {
    return ModelTree.flatten(ModelTree.build(models));
  }
}
