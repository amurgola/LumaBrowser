import PaletteDeepLinks from '../../chat/PaletteDeepLinks.js';
import StatusLine from '../StatusLine.js';
import SystemStatus from '../system/SystemStatus.js';
import AddonModels from './AddonModels.js';
import DrafterDownloads from './DrafterDownloads.js';
import DrafterModal from './DrafterModal.js';
import LlmModelRow from './LlmModelRow.js';
import ModelFrameworkPin from './ModelFrameworkPin.js';
import ModelsCardHtml from './ModelsCardHtml.js';
import ModelSearch from '../../models/ModelSearch.js';

export default class ModelsCard {
  static LLM_NAMESPACE = 'mlLlmRows';

  static ADDON_NAMESPACE = 'mlLlmAddon';

  constructor(ctx, modelList) {
    this._ctx = ctx;
    this._modelList = modelList;
    this._llmCtl = null;
    this._scaffolded = false;
    this._fitPathByKey = new Map();
    this.addons = new AddonModels(ctx);
    this.drafters = new DrafterDownloads(ctx);
    this.drafterModal = new DrafterModal(ctx, this.drafters);
    this.pins = new ModelFrameworkPin(ctx);
    this._rows = new LlmModelRow({
      ctxFit: ctx.ctxFit,
      fitBlock: (path) => ctx.cards.fitTest.view.blockHtml(path),
    });
  }

  async render() {
    const api = this._ctx.api;
    if (!api || !api.getModelsView) { this._error('llmDiagAPI.getModelsView is unavailable.'); return; }
    const [res] = await Promise.all([api.getModelsView(), this._ctx.ctxFit.load(), this._loadFrameworks()]);
    if (!res || !res.success) { this._error((res && res.error) || 'Failed to load models view'); return; }
    this._ctx.library.scan = res.scan;
    this.renderView(res.config, res.scan);
  }

  renderView(config, scan) {
    const body = this._body();
    if (!this._ensureScaffold(body)) return;
    this._paintPill(scan);
    SystemStatus.emit(this._ctx.doc, 'models', SystemStatus.models(config, scan));
    body.querySelector('[data-ml-chrome="top"]').innerHTML = ModelsCardHtml.controls(config) + ModelsCardHtml.listNote(scan);
    body.querySelector('[data-ml-chrome="list-note"]').innerHTML = '';
    body.querySelector('[data-ml-chrome="bottom"]').innerHTML = ModelsCardHtml.bottom(scan);
    this.updateInstalledSummary();
    this._setRows(scan && scan.available ? (scan.models || []) : []);
    this.addons.render(body);
    this._ctx.cards.fitTest.hydrate();
  }

  updateInstalledSummary() {
    const meta = this._ctx.doc.querySelector('#modelsBody [data-ml-chrome="installed-meta"]');
    if (!meta) return;
    const curPath = this._ctx.lastDefaults && this._ctx.lastDefaults.modelPath;
    meta.innerHTML = ModelsCardHtml.installedMeta(this._ctx.library.count(), this._ctx.library.find(curPath));
  }

  async reveal(path) {
    await this.render();
    const key = this._keyOfPath(path);
    if (key == null || !this._llmCtl) return null;
    this._llmCtl.patchRow(key, { expanded: true });
    const handle = this._body().querySelector(`[data-rename-model][data-name-key="${ModelsCard._cssString(key)}"]`);
    const row = handle && handle.closest('.model-row');
    if (!row) return null;
    PaletteDeepLinks.openFolds(row);
    PaletteDeepLinks.highlight(row);
    return row;
  }

  _keyOfPath(path) {
    for (const [key, weightsPath] of this._fitPathByKey) if (weightsPath === path) return key;
    return null;
  }

  static _cssString(text) {
    return String(text).replace(/["\\]/g, '\\$&');
  }

  async applyDirChange(newDir) {
    const status = StatusLine.for(this._ctx.doc.querySelector('[data-models-status]'), 'path-hint-status');
    status('', 'Saving…');
    const res = await this._ctx.api.setModelsDir(newDir);
    if (!res || !res.success) { status('bad', (res && res.error) || 'Save failed.'); return; }
    status('ok', newDir ? 'Saved' : 'Reverted to default');
    this._ctx.library.scan = res.scan;
    await this._ctx.ctxFit.load();
    this.renderView(res.config, res.scan);
    this._ctx.cards.defaults.render();
  }

  refreshFitSections(htmlFor) {
    if (!this._llmCtl) return;
    this._llmCtl.patchAll((row) => {
      const path = this._fitPathByKey.get(row.mlKey);
      return path ? { fitHtml: htmlFor(path) } : null;
    });
  }

  _ensureScaffold(body) {
    if (this._scaffolded && body.querySelector('[data-ml-mount="llm"]')) return true;
    if (!this._modelList || typeof this._modelList.mount !== 'function') return false;
    body.className = '';
    body.innerHTML = ModelsCardHtml.scaffold();
    this._llmCtl = this._modelList.mount(body.querySelector('[data-ml-mount="llm"]'), ModelsCard.LLM_NAMESPACE, {
      onAction: (row, act, e, btn) => this._onRowAction(row, act, btn),
      onChange: (row, control) => { if (control.matches('[data-model-framework]')) this.pins.save(control); },
    });
    this.drafters.attach(this._llmCtl);
    const addonCtl = this._modelList.mount(body.querySelector('[data-ml-mount="llm-addon"]'), ModelsCard.ADDON_NAMESPACE, {
      onAction: (row, act, e, btn) => this.addons.onAction(row, act, e, btn),
    });
    this.addons.attach(addonCtl);
    this._scaffolded = true;
    return true;
  }

  _onRowAction(row, act, btn) {
    if (act === 'hf-page') {
      const repo = btn && btn.dataset && btn.dataset.repo;
      if (repo) ModelSearch.openLink(this._ctx.api, `https://huggingface.co/${repo}`, true);
      return true;
    }
    if (act === 'drafter') {
      const key = row && row.mlKey != null ? row.mlKey : (btn && btn.dataset && btn.dataset.key);
      this.drafterModal.open(key);
      return true;
    }
    return this.drafters.onAction(row, act, btn);
  }

  _setRows(models) {
    this._fitPathByKey.clear();
    for (const m of models) {
      const path = LlmModelRow.weightsPath(m);
      if (path) this._fitPathByKey.set(LlmModelRow.nameKey(m), path);
    }
    if (this._llmCtl) this._llmCtl.set(this._rows.views(models, this._ctx.frameworks || null));
  }

  _loadFrameworks() {
    const store = this._ctx.frameworks;
    if (!store || store.view || typeof store.load !== 'function') return null;
    return Promise.resolve(store.load(this._ctx.api)).catch(() => null);
  }

  _paintPill(scan) {
    const pill = this._ctx.doc.getElementById('modelsPill');
    pill.className = 'luma-badge accent';
    pill.textContent = ModelsCardHtml.pillText(scan);
  }

  _body() {
    return this._ctx.doc.getElementById('modelsBody');
  }

  _error(text) {
    const body = this._body();
    body.className = 'luma-error';
    body.textContent = text;
    SystemStatus.emit(this._ctx.doc, 'models', SystemStatus.error(text));
  }
}
