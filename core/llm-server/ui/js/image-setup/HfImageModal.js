import ModelBrowserDownload from '../model-browser/ModelBrowserDownload.js';
import ModelBrowserWindow from '../model-browser/ModelBrowserWindow.js';
import ReadmeRenderer from '../models/ReadmeRenderer.js';
import HfImageDownloadSource from './HfImageDownloadSource.js';
import HfImageModalMarkup from './HfImageModalMarkup.js';
import HfImageResultRow from './HfImageResultRow.js';
import ImageSearchSources from './ImageSearchSources.js';

export default class HfImageModal extends ModelBrowserWindow {
  static RESULT_LIMIT = 30;

  static DEFAULT_SORT = 'trending';

  static ANY_AGE = '0';

  constructor(panel, { onClosed } = {}) {
    super({ onClosed });
    this._panel = panel;
    this._download = new ModelBrowserDownload(this, new HfImageDownloadSource(this, panel));
    this._items = [];
    this._selected = null;
    this._detail = null;
    this._cardHtml = '';
    this._pick = null;
    this._details = new Map();
    this._installedHere = new Map();
    this._searchSeq = 0;
    this._detailSeq = 0;
  }

  rootApi() {
    return typeof this._panel.root === 'function' ? this._panel.root() : null;
  }

  get title() {
    return HfImageModalMarkup.TITLE;
  }

  open(opts = {}) {
    if (this.isOpen()) return;
    const options = opts || {};
    this._items = [];
    this._selected = null;
    this._detail = null;
    this._pick = null;
    this._details.clear();
    this._installedHere = new Map();
    this._show({ query: options.query || '', ...ImageSearchSources.state(ImageSearchSources.HUGGING_FACE, options.sources) });
    this.search();
  }

  pick() {
    return this.isOpen() ? this._pick : null;
  }

  _openName() {
    return this._selected ? String(this._selected).split('/').pop() : '';
  }

  _spec() {
    return {
      markup: HfImageModalMarkup.MARKUP,
      templates: HfImageModalMarkup.TEMPLATES,
      state: {
        subtitle: 'Image models', query: '', sort: HfImageModal.DEFAULT_SORT, sortOptions: HfImageModalMarkup.SORT_OPTIONS.slice(),
        period: HfImageModal.ANY_AGE, periodOptions: HfImageModalMarkup.PERIOD_OPTIONS.slice(),
        kind: HfImageModalMarkup.KIND_OPTIONS[0].value, kindOptions: HfImageModalMarkup.KIND_OPTIONS.slice(), installable: true,
        ...ImageSearchSources.state(ImageSearchSources.HUGGING_FACE, false),
        statusText: '', hiddenText: '', hiddenTitle: null, rows: [], pane: [{ key: 'empty', kind: 'empty' }],
      },
      handlers: { sourcePicked: (_item, event) => this._panel.switchModelSearch(this, ImageSearchSources.picked(event)) },
    };
  }

  async search() {
    if (!this.isOpen()) return;
    this._cancelSearchTimer();
    const state = this.view.state;
    const query = String(state.query || '').trim();
    const days = Number(state.period) || 0;
    const seq = ++this._searchSeq;
    this.view.set({ statusText: 'Searching…', error: '', hiddenText: '', hiddenTitle: null });
    let result;
    try {
      result = await this._panel.api().hfImageSearch({ query, kind: state.kind, sort: state.sort, days, installable: !!state.installable, limit: HfImageModal.RESULT_LIMIT });
    } catch (err) { result = { success: false, error: err.message || 'Hugging Face search failed.' }; }
    if (!this.isOpen() || seq !== this._searchSeq) return;
    this._showResults(result, query, days);
  }

  _showResults(result, query, days) {
    if (!result || !result.success) {
      this._items = [];
      this.view.set({ statusText: '', error: (result && result.error) || 'Hugging Face search failed.', rows: [] });
      return;
    }
    this._items = result.items || [];
    const status = result.address
      ? { statusText: 'Hugging Face address', hiddenText: '', hiddenTitle: null }
      : HfImageResultRow.status(this._items.length, query, result.hidden, days);
    this.view.set(status);
    this._paintRows();
    if (result.address) this.select(result.address.repoId, result.address.file);
  }

  _paintRows() {
    this.view.state.rows = this._items.map((item) => HfImageResultRow.row(item, this._selected, this._holdsRepo(item)));
  }

  async select(repoId, file = null) {
    if (!this.isOpen() || !repoId) return;
    this._selected = repoId;
    this._detail = null;
    this._pick = null;
    for (const row of this.view.state.rows) row.selected = row.itemId === repoId;
    const seq = ++this._detailSeq;
    this.view.state.pane = [{ key: 'loading', kind: 'loading' }];
    const result = await this._loadDetail(repoId);
    if (!this.isOpen() || seq !== this._detailSeq) return;
    if (!result || !result.success || !result.preview) {
      this.view.state.pane = [{ key: 'error', kind: 'error', text: (result && result.error) || 'Could not load this repo.' }];
      return;
    }
    this._detail = result.preview;
    this._cardHtml = ReadmeRenderer.render(result.preview.readme, { repoId });
    this._showVariant(HfImageModal._startIndex(result.preview, file));
    this._showPaneFromTheTop();
  }

  prefetch(repoId) {
    this._loadDetail(repoId);
  }

  pickVariant(value) {
    if (this._detail) this._showVariant(Number(value));
  }

  openLink(url, fromPageButton) {
    if (fromPageButton) this._panel.openInTab(url);
    else this._panel.openExternal(url);
  }

  holds(pick) {
    return this._installedHere.has(pick.key) || !!this._installedModel(pick);
  }

  noteAnswer(pick, result) {
    if (!result || !result.success) return;
    this._installedHere.set(pick.key, result.id || null);
    this.markDownloaded(pick);
  }

  markDownloaded(pick) {
    if (!this._view) return;
    if (!this._installedHere.has(pick.key)) this._installedHere.set(pick.key, null);
    this._paintRows();
    if (this._detail && this._detail.repoId === pick.repoId) this._paintPickerLabels();
  }

  async modelIdOf(pick) {
    const known = this._installedHere.get(pick.key);
    if (known) return known;
    if (typeof this._panel.refreshModels === 'function') await this._panel.refreshModels();
    const model = this._installedModel(pick);
    return model ? model.id : null;
  }

  _showVariant(index) {
    const detail = this._detail;
    const variant = (detail.variants || [])[index] || null;
    this._pick = HfImageResultRow.pick(detail, variant);
    this.view.set({ pane: [HfImageResultRow.pane(detail, { index, held: (candidate) => this._holdsVariant(candidate), cardHtml: this._cardHtml })] });
    this.syncDownload();
  }

  _paintPickerLabels() {
    const pane = this.livePane();
    const picker = pane && pane.pickers[0];
    if (!picker) return;
    picker.options = this._detail.variants.map((variant, at) => ({ value: String(at), label: HfImageResultRow.optionLabel(variant, this._holdsVariant(variant)) }));
  }

  static _startIndex(detail, file) {
    const variants = detail.variants || [];
    const pasted = file ? variants.findIndex((variant) => variant.path === file) : -1;
    if (pasted >= 0) return pasted;
    return variants[detail.recommended] ? detail.recommended : 0;
  }

  _holdsVariant(variant) {
    const pick = HfImageResultRow.pick(this._detail, variant);
    return !!pick && this.holds(pick);
  }

  _holdsRepo(item) {
    const prefix = `${item.repoId}:`;
    if ([...this._installedHere.keys()].some((key) => key.startsWith(prefix))) return true;
    return this._installedModels().some((model) => (item.catalogId && model.id === item.catalogId) || HfImageModal._repoOf(model) === item.repoId);
  }

  _installedModel(pick) {
    return this._installedModels().find((model) => HfImageModal._isModelOf(model, pick)) || null;
  }

  _installedModels() {
    const store = this._panel.store;
    return store && typeof store.installedModels === 'function' ? store.installedModels() : [];
  }

  static _isModelOf(model, pick) {
    if (pick.catalog) {
      const diffusion = model.files && model.files.diffusion;
      return model.id === pick.catalog.id && !!diffusion && diffusion.file === pick.file;
    }
    const origin = model.manifest && model.manifest.huggingface;
    return !!origin && origin.repoId === pick.repoId && origin.file === pick.path;
  }

  static _repoOf(model) {
    const origin = model && model.manifest && model.manifest.huggingface;
    return origin ? origin.repoId : null;
  }

  _loadDetail(repoId) {
    let load = this._details.get(repoId);
    if (!load) {
      load = this._panel.api().hfImagePreview({ repoId }).catch((err) => ({ success: false, error: err.message || 'Could not read that repo.' }));
      this._details.set(repoId, load);
      load.then((result) => { if (!result || !result.success) this._details.delete(repoId); });
    }
    return load;
  }
}
