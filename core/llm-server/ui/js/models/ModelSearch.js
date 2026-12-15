import ResonantView from '../resonant/ResonantView.js';
import HostPlatform from '../wizard/HostPlatform.js';
import FormatLabels from '../setup-ui/frameworks/FormatLabels.js';
import ModelSearchDetail from './ModelSearchDetail.js';
import ModelSearchDownload from './ModelSearchDownload.js';
import ModelSearchMarkup from './ModelSearchMarkup.js';
import ModelSearchRow from './ModelSearchRow.js';

export default class ModelSearch {
  static DEBOUNCE_MS = 200;

  static RESULT_LIMIT = 30;

  static DEFAULT_SORT = 'trending';

  static GGUF = 'gguf';

  static MLX = 'mlx';

  static FORMAT_LABELS = Object.freeze({ gguf: 'GGUF', mlx: 'MLX' });

  static formatLabel(format) {
    return ModelSearch.FORMAT_LABELS[format] || FormatLabels.noun(format);
  }

  constructor(opts) {
    const options = opts || {};
    this._getApi = options.getApi || (() => window.llmDiagAPI);
    this._isMac = options.isMac != null ? !!options.isMac : HostPlatform.isMac();
    this.overlay = null;
    this.state = null;
    this._view = null;
    this._download = null;
    this._searchTimer = null;
    this._searchSeq = 0;
    this._expandSeq = 0;
    this._offModelEvent = null;
    this._repoLoads = new Map();
    this._detail = new ModelSearchDetail(this);
    this._onKeydown = (event) => this._handleKeydown(event);
  }

  api() {
    return this._getApi();
  }

  open() {
    if (!this._view) this._build();
    this.state = { format: ModelSearch.GGUF, results: [], selectedRepo: null, sel: null, downloading: false };
    this._download = null;
    this._repoLoads.clear();
    this._listenForEscape();
    this._view.set({ shown: true, ...ModelSearch._openState([ModelSearch.GGUF]) });
    this._offerFormats();
    setTimeout(() => { const input = this.overlay.querySelector('.ms-search-in'); if (input) input.focus(); }, 30);
    this._runSearch();
  }

  close() {
    if (this._searchTimer) { clearTimeout(this._searchTimer); this._searchTimer = null; }
    this.setModelEventOff(null);
    if (this.state && this.state.downloading) { try { this.api().cancelModelDownload(); } catch (_) {} }
    document.removeEventListener('keydown', this._onKeydown);
    if (this._view) this._view.set({ shown: false });
    this.state = null;
  }

  startDownload() {
    this._download = new ModelSearchDownload(this);
    return this._download.start();
  }

  setModelEventOff(off) {
    if (this._offModelEvent) { try { this._offModelEvent(); } catch (_) {} }
    this._offModelEvent = off || null;
  }

  livePane() {
    const pane = this._view && this._view.state.pane;
    return pane && pane[0] && pane[0].kind === 'ready' ? pane[0] : null;
  }

  liveBar() {
    const pane = this.livePane();
    return pane && pane.bars[0] ? pane.bars[0] : null;
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  _build() {
    this.overlay = document.createElement('div');
    this.overlay.className = 'luma-modal-overlay ms-overlay';
    this.overlay.setAttribute('res-attr', '{ hidden: !shown }');
    this.overlay.setAttribute('res-onclick', 'res.backdrop');
    document.body.appendChild(this.overlay);
    this._view = new ResonantView({
      markup: ModelSearchMarkup.MARKUP,
      templates: ModelSearchMarkup.TEMPLATES,
      state: { shown: false, sortOptions: ModelSearchMarkup.SORT_OPTIONS.slice(), ...ModelSearch._openState([ModelSearch.GGUF]) },
      handlers: this._handlers(),
    }).mount(this.overlay);
  }

  _handlers() {
    return {
      close: () => this.close(),
      backdrop: (_data, event) => { if (event && event.target === this.overlay) this.close(); },
      queryTyped: () => this._debounceSearch(),
      refilter: () => this._runSearch(),
      formatPicked: () => this._onFormat(),
      pickRow: (row) => this._selectRepo(row.repoId),
      hoverRow: (row) => { if (this.state) this._loadRepo(row.repoId); },
      pickQuant: (picker) => this._detail.pickQuant(Number(picker.value)),
      openRepoPage: (pane) => ModelSearch.openLink(this.api(), pane.hfUrl, true),
      cardClick: (_pane, event) => this._cardClick(event),
      download: () => this.startDownload(),
      cancelDownload: () => { if (this._download) this._download.cancel(); },
      showModel: () => { if (this._download) this._download.showModel(); },
    };
  }

  static _openState(formats) {
    return {
      query: '',
      sort: ModelSearch.DEFAULT_SORT,
      fit: true,
      ...ModelSearch._formatState(ModelSearch.GGUF),
      ...ModelSearch._pickerState(formats),
      statusText: '',
      statusError: '',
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

  _listenForEscape() {
    document.removeEventListener('keydown', this._onKeydown);
    document.addEventListener('keydown', this._onKeydown);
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

  _handleKeydown(event) {
    if (event.key === 'Escape' && this.state) { event.stopPropagation(); this.close(); }
  }

  _debounceSearch() {
    if (this._searchTimer) clearTimeout(this._searchTimer);
    this._searchTimer = setTimeout(() => this._runSearch(), ModelSearch.DEBOUNCE_MS);
  }

  _onFormat() {
    if (!this.state) return;
    const format = this._view.state.format;
    Object.assign(this.state, { format, selectedRepo: null, sel: null });
    this._view.set({ ...ModelSearch._formatState(format), pane: ModelSearch._emptyPane() });
    this._runSearch();
  }

  _mode() {
    return { format: this.state.format, mlx: this.state.format === ModelSearch.MLX };
  }

  async _runSearch() {
    if (!this.state) return;
    const view = this._view.state;
    const query = String(view.query || '').trim();
    const seq = ++this._searchSeq;
    this._view.set({ statusText: 'Searching…', statusError: '', hiddenText: '', hiddenTitle: null });
    let result;
    try {
      result = await this.api().searchModels({ query, sort: view.sort, limit: ModelSearch.RESULT_LIMIT, ...this._mode(), fit: !!view.fit });
    } catch (err) { result = { success: false, error: err.message }; }
    if (!this.state || seq !== this._searchSeq) return;
    this._showResults(result, query);
  }

  _showResults(result, query) {
    if (!result || !result.success) {
      this._view.set({ statusText: '', statusError: (result && result.error) || 'Search failed.', rows: [] });
      return;
    }
    this.state.results = result.results || [];
    const status = result.address
      ? { statusText: 'Hugging Face address', hiddenText: '', hiddenTitle: null }
      : ModelSearchRow.status(this.state.results.length, query, result.hidden);
    this._view.set({ ...status, rows: this.state.results.map((model) => ModelSearchRow.row(model, this.state.selectedRepo === model.repoId)) });
    if (result.address) this._selectRepo(result.address.repoId, result.address.file);
  }

  async _selectRepo(repoId, file = null) {
    if (!this.state || !repoId) return;
    Object.assign(this.state, { selectedRepo: repoId, sel: null });
    for (const row of this._view.state.rows) row.selected = row.repoId === repoId;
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

  _cardClick(event) {
    const link = event && event.target && event.target.closest ? event.target.closest('[data-href]') : null;
    if (!link) return;
    event.preventDefault();
    ModelSearch.openLink(this.api(), link.dataset.href, link.hasAttribute('data-in-tab'));
  }

  static openLink(api, url, inTab) {
    if (!url || !/^https?:/i.test(url) || !api) return;
    if (inTab && api.liveApi && api.liveApi.openTab) api.liveApi.openTab({ url });
    else if (api.openExternal) api.openExternal(url);
  }
}
