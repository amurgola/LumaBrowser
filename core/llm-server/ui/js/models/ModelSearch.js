import HostPlatform from '../wizard/HostPlatform.js';
import FormatLabels from '../setup-ui/frameworks/FormatLabels.js';
import ModelBrowserDownload from '../model-browser/ModelBrowserDownload.js';
import ModelBrowserWindow from '../model-browser/ModelBrowserWindow.js';
import HubDownloadSource from './HubDownloadSource.js';
import ModelSearchDetail from './ModelSearchDetail.js';
import ModelSearchMarkup from './ModelSearchMarkup.js';
import ModelSearchRow from './ModelSearchRow.js';

export default class ModelSearch extends ModelBrowserWindow {
  static DEBOUNCE_MS = 200;

  static RESULT_LIMIT = 30;

  static DEFAULT_SORT = 'trending';

  static TITLE = 'Search models';

  static ANY_AGE = '0';

  static GGUF = 'gguf';

  static MLX = 'mlx';

  static FORMAT_LABELS = Object.freeze({ gguf: 'GGUF', mlx: 'MLX' });

  static formatLabel(format) {
    return ModelSearch.FORMAT_LABELS[format] || FormatLabels.noun(format);
  }

  constructor(opts) {
    const options = opts || {};
    super({ onClosed: options.onClosed });
    this._getApi = options.getApi || (() => window.llmDiagAPI);
    this._isMac = options.isMac != null ? !!options.isMac : HostPlatform.isMac();
    this.state = null;
    this._download = new ModelBrowserDownload(this, new HubDownloadSource(this));
    this._searchSeq = 0;
    this._expandSeq = 0;
    this._repoLoads = new Map();
    this._detail = new ModelSearchDetail(this);
  }

  api() {
    return this._getApi();
  }

  rootApi() {
    return this._getApi();
  }

  get title() {
    return ModelSearch.TITLE;
  }

  open() {
    this.state = { format: ModelSearch.GGUF, results: [], selectedRepo: null, sel: null };
    this._repoLoads.clear();
    this._show();
    this._offerFormats();
    this.search();
  }

  close() {
    super.close();
    this.state = null;
  }

  startDownload() {
    return this._download.start();
  }

  pick() {
    return this.state ? this.state.sel : null;
  }

  markDownloaded(sel) {
    if (!this._view) return;
    const row = this._view.state.rows.find((candidate) => candidate.itemId === sel.repoId);
    if (row) Object.assign(row, ModelSearchRow.installedLook(row.gated, true));
  }

  _openName() {
    return this.state && this.state.selectedRepo ? String(this.state.selectedRepo).split('/').pop() : '';
  }

  _spec() {
    return {
      markup: ModelSearchMarkup.MARKUP,
      templates: ModelSearchMarkup.TEMPLATES,
      state: {
        sortOptions: ModelSearchMarkup.SORT_OPTIONS.slice(), periodOptions: ModelSearchMarkup.PERIOD_OPTIONS.slice(),
        ...ModelSearch._openState([ModelSearch.GGUF]),
      },
      handlers: { formatPicked: () => this._onFormat() },
    };
  }

  static _openState(formats) {
    return {
      query: '',
      sort: ModelSearch.DEFAULT_SORT,
      period: ModelSearch.ANY_AGE,
      fit: true,
      ...ModelSearch._formatState(ModelSearch.GGUF),
      ...ModelSearch._pickerState(formats),
      statusText: '',
      hiddenText: '',
      hiddenTitle: null,
      rows: [],
      pane: ModelSearch._emptyPane(),
    };
  }

  static _emptyPane() {
    return [{ key: 'empty', kind: 'empty' }];
  }

  static _formatState(format) {
    return { format, subtitle: 'Hugging Face · ' + ModelSearch.formatLabel(format), fitOffered: format === ModelSearch.GGUF };
  }

  static _pickerState(formats) {
    return { formatOptions: formats.map((id) => ({ value: id, label: ModelSearch.formatLabel(id) })), formatPickerShown: formats.length > 1 };
  }

  async _offerFormats() {
    const formats = [ModelSearch.GGUF].concat(this._isMac ? [ModelSearch.MLX] : [], await this._frameworkFormats());
    if (this.state) this._view.set(ModelSearch._pickerState(formats));
  }

  async _frameworkFormats() {
    const api = this.api();
    if (!api || !api.getFrameworksView) return [];
    try {
      const result = await api.getFrameworksView();
      const formats = (result && result.success && result.view && result.view.formats) || [];
      return formats.filter((format) => format.hub).map((format) => format.id);
    } catch (_) {
      return [];
    }
  }

  _onFormat() {
    if (!this.state) return;
    const format = this._view.state.format;
    Object.assign(this.state, { format, selectedRepo: null, sel: null });
    this._view.set({ ...ModelSearch._formatState(format), pane: ModelSearch._emptyPane() });
    this.search();
  }

  _mode() {
    return { format: this.state.format, mlx: this.state.format === ModelSearch.MLX };
  }

  async search() {
    if (!this.state) return;
    const view = this._view.state;
    const query = String(view.query || '').trim();
    const days = Number(view.period) || 0;
    const seq = ++this._searchSeq;
    this._view.set({ statusText: 'Searching…', error: '', hiddenText: '', hiddenTitle: null });
    let result;
    try {
      result = await this.api().searchModels({ query, sort: view.sort, limit: ModelSearch.RESULT_LIMIT, ...this._mode(), fit: !!view.fit, days });
    } catch (err) { result = { success: false, error: err.message }; }
    if (!this.state || seq !== this._searchSeq) return;
    this._showResults(result, query, days);
  }

  _showResults(result, query, days) {
    if (!result || !result.success) {
      this._view.set({ statusText: '', error: (result && result.error) || 'Search failed.', rows: [] });
      return;
    }
    this.state.results = result.results || [];
    const status = result.address
      ? { statusText: 'Hugging Face address', hiddenText: '', hiddenTitle: null }
      : ModelSearchRow.status(this.state.results.length, query, result.hidden, days);
    this._view.set({ ...status, rows: this.state.results.map((model) => ModelSearchRow.row(model, this.state.selectedRepo === model.repoId)) });
    if (result.address) this.select(result.address.repoId, result.address.file);
  }

  async select(repoId, file = null) {
    if (!this.state || !repoId) return;
    Object.assign(this.state, { selectedRepo: repoId, sel: null });
    for (const row of this._view.state.rows) row.selected = row.itemId === repoId;
    this._view.set({ pane: [{ key: 'loading', kind: 'loading' }] });
    const seq = ++this._expandSeq;
    const [expanded, readme] = await this._loadRepo(repoId);
    if (!this.state || seq !== this._expandSeq) return;
    if (!expanded || !expanded.success) {
      this._view.set({ pane: [{ key: 'error', kind: 'error', text: (expanded && expanded.error) || 'Could not load this model.' }] });
      return;
    }
    const pane = this._detail.pane(expanded.info, (readme && readme.success) ? readme.readme : null, file, this.state.format);
    this._view.set({ pane: [pane] });
    this._showPaneFromTheTop();
    this.syncDownload();
  }

  prefetch(repoId) {
    if (this.state) this._loadRepo(repoId);
  }

  pickVariant(value) {
    this._detail.pickQuant(Number(value));
  }

  openLink(url, fromPageButton) {
    ModelSearch.openLink(this.api(), url, fromPageButton);
  }

  _loadRepo(repoId) {
    const key = this.state.format + ':' + repoId;
    let load = this._repoLoads.get(key);
    if (!load) {
      const api = this.api();
      load = Promise.all([
        api.expandModelRepo(repoId, this._mode()).catch((err) => ({ success: false, error: err.message })),
        api.getModelReadme(repoId).catch(() => ({ success: false })),
      ]);
      this._repoLoads.set(key, load);
      load.then(([expanded]) => { if (!expanded || !expanded.success) this._repoLoads.delete(key); });
    }
    return load;
  }

  static openLink(api, url, inTab) {
    if (!url || !/^https?:/i.test(url) || !api) return;
    if (inTab && api.liveApi && api.liveApi.openTab) api.liveApi.openTab({ url });
    else if (api.openExternal) api.openExternal(url);
  }
}
