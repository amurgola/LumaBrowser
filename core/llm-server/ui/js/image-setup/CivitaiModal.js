import ReadmeRenderer from '../models/ReadmeRenderer.js';
import ImageModal from './ImageModal.js';
import CivitaiModalMarkup from './CivitaiModalMarkup.js';
import CivitaiResultRow from './CivitaiResultRow.js';

export default class CivitaiModal extends ImageModal {
  static DEBOUNCE_MS = 250;

  static CIVITAI_URL = /^https?:\/\/(?:www\.)?civitai\.com\//i;

  static DEFAULT_FILTERS = {
    types: [{ id: 'Checkpoint', label: 'Checkpoints' }, { id: 'LORA', label: 'LoRAs' }],
    bases: [{ id: 'importable', label: 'Installable bases' }],
    sorts: ['Most Downloaded', 'Highest Rated', 'Newest'],
  };

  static FAMILY_BASE = { id: 'family', label: 'Fits this model' };

  constructor(panel) {
    super();
    this._panel = panel;
    this._items = [];
    this._cursor = null;
    this._filters = null;
    this._settings = { hasToken: false, tokenSource: null, nsfw: false };
    this._selected = null;
    this._details = new Map();
    this._searchTimer = null;
    this._searchSeq = 0;
    this._detailSeq = 0;
    this._family = null;
    this._onClose = null;
    this._libraryVersions = new Set();
    this._addedLoras = [];
    this._installing = false;
  }

  open(opts = {}) {
    if (this.isOpen()) return;
    this._items = [];
    this._cursor = null;
    this._selected = null;
    this._filters = null;
    this._details.clear();
    this._family = opts.family || null;
    this._onClose = opts.onClose || null;
    this._libraryVersions = new Set();
    this._addedLoras = [];
    this.show({
      markup: CivitaiModalMarkup.MARKUP,
      templates: CivitaiModalMarkup.TEMPLATES,
      state: {
        subtitle: '', query: '', sort: '', sortOptions: [], type: '', typeOptions: [], base: '', baseOptions: [],
        nsfw: false, status: '', rows: [], moreShown: false, keyState: '', token: '', pane: [{ key: 'empty' }],
      },
      handlers: this._handlers(),
    });
    this._paintFilters(opts.type);
    setTimeout(() => { if (this.wrap) this.wrap.querySelector('#civQuery').focus(); }, 30);
    Promise.all([this._loadSettings(), this._loadLibrary()]).then(() => this.search());
  }

  close() {
    if (this._searchTimer) { clearTimeout(this._searchTimer); this._searchTimer = null; }
    const wasOpen = this.isOpen();
    super.close();
    const onClose = this._onClose;
    this._onClose = null;
    if (wasOpen && onClose) onClose(this._addedLoras.slice());
  }

  _handlers() {
    return {
      queryTyped: () => this._debounceSearch(),
      queryKey: (_item, event) => { if (event.key === 'Enter') { event.preventDefault(); this.search(); } },
      refilter: () => this.search(),
      typePicked: () => { this._paintSubtitle(); this.search(); },
      nsfwChanged: () => this._saveSettings({ nsfw: !!this.view.state.nsfw }).then(() => this.search()),
      saveKey: () => this._saveSettings({ token: this.view.state.token }),
      clearKey: () => { this.view.state.token = ''; this._saveSettings({ token: '' }); },
      more: () => this.search({ more: true }),
      pickRow: (row) => this.select(row.modelId, null),
      hoverRow: (row) => this._loadDetail({ modelId: row.modelId, versionId: null }),
      pickVersion: (pane, event) => this.select(pane.modelId, Number(event.target.value)),
      openLink: (_pane, event) => this._panel.openInTab(event.currentTarget.dataset.href),
      pageClick: (_pane, event) => this._onPageClick(event),
      install: (bar) => this._onInstall(bar),
    };
  }

  _onPageClick(event) {
    const link = event.target.closest && event.target.closest('[data-href]');
    if (!link) return;
    event.preventDefault();
    this._panel.openInTab(link.dataset.href);
  }

  _onInstall(bar) {
    const args = { modelId: Number(bar.modelId), versionId: Number(bar.versionId), fileId: bar.fileId ? Number(bar.fileId) : undefined };
    if (bar.kind === 'lora') this.installLora(args, bar); else this.install(args, bar);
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

  _debounceSearch() {
    if (this._searchTimer) clearTimeout(this._searchTimer);
    this._searchTimer = setTimeout(() => this.search(), CivitaiModal.DEBOUNCE_MS);
  }

  async search({ more = false } = {}) {
    if (!this.isOpen()) return;
    if (this._searchTimer) { clearTimeout(this._searchTimer); this._searchTimer = null; }
    const state = this.view.state;
    const query = String(state.query || '').trim();
    if (CivitaiModal.CIVITAI_URL.test(query)) { this.openUrl(query); return; }
    this.setError('');
    const seq = ++this._searchSeq;
    if (!more) { this._items = []; this._cursor = null; this._paintRows(); }
    this.view.set({ status: 'Searching…', moreShown: false });
    let r;
    try {
      r = await this._panel.api().civitaiSearch({
        query: query || undefined, types: [state.type], base: state.base, sort: state.sort, cursor: more ? this._cursor : undefined,
        ...(this._family ? { family: this._family } : {}),
      });
    } catch (err) { r = { success: false, error: err.message || 'CivitAI search failed.' }; }
    if (!this.isOpen() || seq !== this._searchSeq) return;
    if (!r || !r.success) { this.view.state.status = ''; this.setError((r && r.error) || 'CivitAI search failed.'); return; }
    if (r.filters) { this._filters = r.filters; this._paintFilters(); }
    const fresh = r.items || [];
    this._items = more ? this._items.concat(fresh) : fresh;
    this._cursor = r.nextCursor || null;
    this._paintRows();
    this.view.set({ status: CivitaiResultRow.statusText(this._items.length, query), moreShown: !!this._cursor });
  }

  _paintRows() {
    const selectedId = this._selected ? this._selected.modelId : null;
    this.view.state.rows = this._items.map((item, index) => CivitaiResultRow.row(item, index, selectedId));
  }

  async openUrl(url) {
    this.setError('');
    this._searchSeq += 1;
    this.view.set({ status: 'Reading the model page…', moreShown: false });
    const r = await this._loadDetail({ url });
    if (!this.isOpen()) return;
    if (!r || !r.success || !r.preview) { this.view.state.status = ''; this.setError((r && r.error) || 'Could not read that model.'); return; }
    this._items = [r.preview];
    this._cursor = null;
    this._paintRows();
    this.view.state.status = 'Model page';
    for (const key of [this._key(r.preview.modelId, null), this._key(r.preview.modelId, r.preview.versionId)]) this._details.set(key, Promise.resolve(r));
    this.select(r.preview.modelId, r.preview.versionId);
  }

  async select(modelId, versionId = null) {
    if (!this.isOpen()) return;
    this._selected = { modelId, versionId };
    for (const row of this.view.state.rows) row.selected = row.modelId === modelId;
    const seq = ++this._detailSeq;
    this.view.state.pane = [{ key: 'loading', kind: 'loading' }];
    const r = await this._loadDetail({ modelId, versionId });
    if (!this.isOpen() || seq !== this._detailSeq) return;
    if (!r || !r.success || !r.preview) {
      this.view.state.pane = [{ key: 'error', kind: 'error', text: (r && r.error) || 'Could not load this model.' }];
      return;
    }
    const d = r.preview;
    this.view.state.pane = [CivitaiResultRow.pane(d, {
      busy: !!this._panel.store.activeDl, lora: this._loraState(d), pageHtml: ReadmeRenderer.render(d.description),
    })];
  }

  _loraState(d) {
    const base = d.version && d.version.loraBase;
    if (!base) return null;
    const store = this._panel.store;
    const installed = store.installedModels ? store.installedModels() : [];
    return {
      inLibrary: this._libraryVersions.has(d.versionId),
      fits: installed.filter((m) => base.families.includes(m.family)).map((m) => m.displayName || m.label || m.id),
    };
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

  async install(args, bar) {
    this.setError('');
    if (this._panel.store.activeDl) { this.setError('Another download is still running.'); return; }
    CivitaiModal._barBusy(bar, 'Starting…');
    this._panel.store.downloadError = null;
    this._installing = true;
    let r;
    try {
      r = await this._panel.api().importModelFromCivitai(args);
    } catch (err) {
      r = { success: false, error: err.message || 'Install request failed.' };
    }
    this._installing = false;
    if (r && r.success && r.id) {
      this.close();
      await this._panel.focusModel(r.id, 'tune');
      return;
    }
    if (r && r.canceled) { this.close(); return; }
    this.setError((r && r.error) || 'Install failed.');
    CivitaiModal._barIdle(bar, 'Install');
  }

  static _barBusy(bar, label) {
    if (bar) { bar.disabled = true; bar.label = label; }
  }

  static _barIdle(bar, label) {
    if (bar) { bar.disabled = false; bar.label = label; }
  }

  onModelEvent(evt) {
    if (this._installing && evt && evt.type === 'start' && this.isOpen()) this.close();
  }

  async installLora(args, bar) {
    this.setError('');
    if (this._panel.store.activeDl) { this.setError('Another download is still running.'); return; }
    CivitaiModal._barBusy(bar, 'Downloading…');
    this._panel.store.downloadError = null;
    let r;
    try {
      r = await this._panel.api().importLoraFromCivitai(args);
    } catch (err) { r = { success: false, error: err.message || 'Download request failed.' }; }
    if (!this.isOpen()) return;
    if (!r || !r.success) {
      if (!r || !r.canceled) this.setError((r && r.error) || 'Download failed.');
      CivitaiModal._barIdle(bar, 'Add to library');
      return;
    }
    this._libraryVersions.add(args.versionId);
    if (r.lora && r.lora.name) this._addedLoras.push(r.lora.name);
    if (this._selected) await this.select(this._selected.modelId, this._selected.versionId);
    if (r.baseNote) this.setError(r.baseNote);
  }
}
