import ModelBrowserDownload from '../model-browser/ModelBrowserDownload.js';
import ModelBrowserWindow from '../model-browser/ModelBrowserWindow.js';
import ReadmeRenderer from '../models/ReadmeRenderer.js';
import CivitaiDownloadSource from './CivitaiDownloadSource.js';
import CivitaiModalMarkup from './CivitaiModalMarkup.js';
import CivitaiResultRow from './CivitaiResultRow.js';
import ImageSearchSources from './ImageSearchSources.js';

export default class CivitaiModal extends ModelBrowserWindow {
  static DEBOUNCE_MS = 250;

  static TITLE = 'Browse CivitAI';

  static CIVITAI_URL = /^https?:\/\/(?:www\.)?civitai\.com\//i;

  static DEFAULT_FILTERS = {
    types: [{ id: 'Checkpoint', label: 'Checkpoints' }, { id: 'LORA', label: 'LoRAs' }],
    bases: [{ id: 'importable', label: 'Installable bases' }],
    sorts: ['Most Downloaded', 'Highest Rated', 'Newest'],
  };

  static FAMILY_BASE = { id: 'family', label: 'Fits this model' };

  constructor(panel, { onClosed } = {}) {
    super({ onClosed });
    this._panel = panel;
    this._download = new ModelBrowserDownload(this, new CivitaiDownloadSource(this, panel));
    this._items = [];
    this._cursor = null;
    this._filters = null;
    this._settings = { hasToken: false, tokenSource: null, nsfw: false };
    this._selected = null;
    this._pick = null;
    this._details = new Map();
    this._searchSeq = 0;
    this._detailSeq = 0;
    this._family = null;
    this._onClose = null;
    this._libraryVersions = new Set();
    this._installedHere = new Map();
    this._addedLoras = [];
  }

  rootApi() {
    return typeof this._panel.root === 'function' ? this._panel.root() : null;
  }

  get title() {
    return CivitaiModal.TITLE;
  }

  open(opts = {}) {
    if (this.isOpen()) return;
    const options = opts || {};
    this._items = [];
    this._cursor = null;
    this._selected = null;
    this._pick = null;
    this._filters = null;
    this._details.clear();
    this._family = options.family || null;
    this._onClose = options.onClose || null;
    this._libraryVersions = new Set();
    this._installedHere = new Map();
    this._addedLoras = [];
    this._show({ query: options.query || '', ...ImageSearchSources.state(ImageSearchSources.CIVITAI, options.sources) });
    this._paintFilters(options.type);
    Promise.all([this._loadSettings(), this._loadLibrary()]).then(() => this.search());
  }

  close() {
    const wasOpen = this.isOpen();
    const onClose = this._onClose;
    this._onClose = null;
    const added = this._addedLoras.slice();
    super.close();
    if (wasOpen && onClose) onClose(added);
  }

  pick() {
    return this.isOpen() ? this._pick : null;
  }

  _openName() {
    return this._pick ? this._pick.name : '';
  }

  _spec() {
    return {
      markup: CivitaiModalMarkup.MARKUP,
      templates: CivitaiModalMarkup.TEMPLATES,
      state: {
        subtitle: '', query: '', sort: '', sortOptions: [], period: CivitaiModalMarkup.ANY_TIME, periodOptions: CivitaiModalMarkup.PERIOD_OPTIONS.slice(),
        type: '', typeOptions: [], base: '', baseOptions: [], nsfw: false, statusText: '', hiddenText: '', hiddenTitle: null,
        ...ImageSearchSources.state(ImageSearchSources.CIVITAI, false),
        rows: [], moreShown: false, keyState: '', token: '', pane: [{ key: 'empty', kind: 'empty' }],
      },
      handlers: {
        typePicked: () => { this._paintSubtitle(); this.search(); },
        nsfwChanged: () => this._saveSettings({ nsfw: !!this.view.state.nsfw }).then(() => this.search()),
        saveKey: () => this._saveSettings({ token: this.view.state.token }),
        clearKey: () => { this.view.state.token = ''; this._saveSettings({ token: '' }); },
        more: () => this.search({ more: true }),
        sourcePicked: (_item, event) => this._panel.switchModelSearch(this, ImageSearchSources.picked(event)),
      },
    };
  }

  prefetch(modelId) {
    this._loadDetail({ modelId, versionId: null });
  }

  pickVariant(value) {
    if (this._selected) this.select(this._selected.modelId, Number(value));
  }

  openLink(url) {
    this._panel.openInTab(url);
  }

  holds(versionId) {
    return this._heldVersions().has(Number(versionId));
  }

  noteAnswer(pick, result) {
    if (!result || !result.success) return;
    if (pick.lora) {
      this._libraryVersions.add(Number(pick.versionId));
      if (result.lora && result.lora.name) this._addedLoras.push(result.lora.name);
      if (result.baseNote) this.setError(result.baseNote);
    } else if (result.id) this._installedHere.set(Number(pick.versionId), result.id);
    this.markDownloaded(pick);
  }

  markDownloaded(pick) {
    if (!this._view) return;
    if (pick.lora) this._libraryVersions.add(Number(pick.versionId));
    else if (!this._installedHere.has(Number(pick.versionId))) this._installedHere.set(Number(pick.versionId), null);
    this._paintRows();
  }

  async modelIdOf(pick) {
    const known = this._installedHere.get(Number(pick.versionId));
    if (known) return known;
    if (typeof this._panel.refreshModels === 'function') await this._panel.refreshModels();
    const model = this._installedModels().find((candidate) => CivitaiModal._versionOf(candidate) === Number(pick.versionId));
    return model ? model.id : null;
  }

  _heldVersions() {
    const held = new Set([...this._libraryVersions, ...this._installedHere.keys()]);
    for (const model of this._installedModels()) {
      const versionId = CivitaiModal._versionOf(model);
      if (versionId) held.add(versionId);
    }
    return held;
  }

  _installedModels() {
    const store = this._panel.store;
    return store && typeof store.installedModels === 'function' ? store.installedModels() : [];
  }

  static _versionOf(model) {
    const origin = model && model.manifest && model.manifest.civitai;
    return origin && origin.versionId ? Number(origin.versionId) : null;
  }

  _paintFilters(type) {
    const f = this._filters || this._defaultFilters();
    const state = this.view.state;
    const keep = (options, current, fallback) => {
      const wanted = current || fallback;
      return options.some((o) => o.value === wanted) ? wanted : (options[0] ? options[0].value : '');
    };
    const typeOptions = f.types.map((t) => ({ value: t.id, label: t.label }));
    const baseOptions = f.bases.map((b) => ({ value: b.id, label: b.label }));
    const sortOptions = f.sorts.map((s) => ({ value: s, label: s }));
    this.view.set({
      typeOptions, baseOptions, sortOptions,
      type: keep(typeOptions, type || state.type, 'Checkpoint'),
      base: keep(baseOptions, state.base, this._family ? CivitaiModal.FAMILY_BASE.id : 'importable'),
      sort: keep(sortOptions, state.sort, 'Most Downloaded'),
    });
    this._paintSubtitle();
  }

  _defaultFilters() {
    const defaults = CivitaiModal.DEFAULT_FILTERS;
    return this._family ? { ...defaults, bases: [CivitaiModal.FAMILY_BASE, ...defaults.bases] } : defaults;
  }

  _paintSubtitle() {
    const state = this.view.state;
    const type = state.typeOptions.find((t) => t.value === state.type);
    if (type) state.subtitle = `CivitAI · ${type.label}`;
  }

  async _loadLibrary() {
    try {
      const api = this._panel.api();
      const r = api.listLoras ? await api.listLoras() : null;
      const loras = (r && r.success && r.loras) || [];
      this._libraryVersions = new Set(loras.map((l) => l.listing && l.listing.versionId).filter(Boolean));
    } catch (_) {}
  }

  async _loadSettings() {
    try {
      const r = await this._panel.api().getCivitaiSettings();
      if (r && r.success) this._applySettings(r);
    } catch (_) {}
  }

  async _saveSettings(patch) {
    this.setError('');
    try {
      const r = await this._panel.api().setCivitaiSettings(patch);
      if (r && r.success) { this._applySettings(r); if (patch.token) this.view.state.token = ''; } else this.setError((r && r.error) || 'Could not save.');
    } catch (err) { this.setError(err.message); }
  }

  _applySettings(s) {
    this._settings = { hasToken: !!s.hasToken, tokenSource: s.tokenSource || null, nsfw: !!s.nsfw };
    const keyState = this._settings.hasToken ? (this._settings.tokenSource === 'env' ? '(from environment)' : '(saved)') : '(none)';
    if (this.view) this.view.set({ nsfw: this._settings.nsfw, keyState });
  }

  async search({ more = false } = {}) {
    if (!this.isOpen()) return;
    this._cancelSearchTimer();
    const state = this.view.state;
    const query = String(state.query || '').trim();
    if (CivitaiModal.CIVITAI_URL.test(query)) { this.openUrl(query); return; }
    this.setError('');
    const seq = ++this._searchSeq;
    if (!more) { this._items = []; this._cursor = null; this._paintRows(); }
    this.view.set({ statusText: 'Searching…', moreShown: false });
    let r;
    try {
      r = await this._panel.api().civitaiSearch({
        query: query || undefined, types: [state.type], base: state.base, sort: state.sort, cursor: more ? this._cursor : undefined,
        ...(state.period && state.period !== CivitaiModalMarkup.ANY_TIME ? { period: state.period } : {}),
        ...(this._family ? { family: this._family } : {}),
      });
    } catch (err) { r = { success: false, error: err.message || 'CivitAI search failed.' }; }
    if (!this.isOpen() || seq !== this._searchSeq) return;
    if (!r || !r.success) { this.view.state.statusText = ''; this.setError((r && r.error) || 'CivitAI search failed.'); return; }
    if (r.filters) { this._filters = r.filters; this._paintFilters(); }
    const fresh = r.items || [];
    this._items = more ? this._items.concat(fresh) : fresh;
    this._cursor = r.nextCursor || null;
    this._paintRows();
    this.view.set({ statusText: CivitaiResultRow.statusText(this._items.length, query), moreShown: !!this._cursor });
  }

  _paintRows() {
    const selectedId = this._selected ? this._selected.modelId : null;
    const held = this._heldVersions();
    this.view.state.rows = this._items.map((item, index) => CivitaiResultRow.row(item, index, selectedId, held));
  }

  async openUrl(url) {
    this.setError('');
    this._searchSeq += 1;
    this.view.set({ statusText: 'Reading the model page…', moreShown: false });
    const r = await this._loadDetail({ url });
    if (!this.isOpen()) return;
    if (!r || !r.success || !r.preview) { this.view.state.statusText = ''; this.setError((r && r.error) || 'Could not read that model.'); return; }
    this._items = [r.preview];
    this._cursor = null;
    this._paintRows();
    this.view.state.statusText = 'Model page';
    for (const key of [this._key(r.preview.modelId, null), this._key(r.preview.modelId, r.preview.versionId)]) this._details.set(key, Promise.resolve(r));
    this.select(r.preview.modelId, r.preview.versionId);
  }

  async select(modelId, versionId = null) {
    if (!this.isOpen()) return;
    this._selected = { modelId, versionId };
    this._pick = null;
    for (const row of this.view.state.rows) row.selected = row.itemId === modelId;
    const seq = ++this._detailSeq;
    this.view.state.pane = [{ key: 'loading', kind: 'loading' }];
    const r = await this._loadDetail({ modelId, versionId });
    if (!this.isOpen() || seq !== this._detailSeq) return;
    if (!r || !r.success || !r.preview) {
      this.view.state.pane = [{ key: 'error', kind: 'error', text: (r && r.error) || 'Could not load this model.' }];
      return;
    }
    const d = r.preview;
    const lora = this._loraState(d);
    this._pick = CivitaiResultRow.pick(d, { lora });
    this.view.set({ pane: [CivitaiResultRow.pane(d, { lora, held: this._heldVersions(), pageHtml: ReadmeRenderer.render(d.description) })] });
    this._showPaneFromTheTop();
    this.syncDownload();
  }

  _loraState(d) {
    const base = d.version && d.version.loraBase;
    if (!base) return null;
    return { fits: this._installedModels().filter((m) => base.families.includes(m.family)).map((m) => m.displayName || m.label || m.id) };
  }

  _loadDetail(args) {
    const key = args.url ? `url:${args.url}` : this._key(args.modelId, args.versionId);
    let load = this._details.get(key);
    if (!load) {
      load = this._panel.api().civitaiPreview(args).catch((err) => ({ success: false, error: err.message || 'Could not read that model.' }));
      this._details.set(key, load);
      load.then((r) => { if (!r || !r.success) this._details.delete(key); });
    }
    return load;
  }

  _key(modelId, versionId) {
    return `${modelId}:${versionId || ''}`;
  }
}
