import ExistingLibraryView from '../setup/ExistingLibraryView.js';
import ResonantView from '../resonant/ResonantView.js';
import LibraryScanMarkup from './LibraryScanMarkup.js';

export default class LibraryScan {
  static VIEW_LIMIT = 50;

  static RUN_LABEL = 'Scan other tools\' libraries';

  static DEFAULT_TEXT = {
    note: 'Finds models in LM Studio, Ollama and the Hugging Face cache. Nothing is copied: a link is placed in your models folder.',
    empty: 'No models found outside your models folder. LM Studio, Ollama and the Hugging Face cache were checked.',
    more: 'Point your models folder at that library to use them all.',
  };

  static _mounted = new WeakMap();

  static mount(mountEl, opts) {
    if (!mountEl) return null;
    const existing = LibraryScan._mounted.get(mountEl);
    if (existing) return existing;
    const root = document.createElement('div');
    root.className = 'ml-scan';
    if (mountEl.parentElement) mountEl.insertAdjacentElement('afterend', root);
    else mountEl.appendChild(root);
    new LibraryScan(opts || {})._mount(root);
    LibraryScan._mounted.set(mountEl, root);
    return root;
  }

  constructor(opts) {
    this._opts = opts;
    this._text = Object.assign({}, LibraryScan.DEFAULT_TEXT, opts.text || {});
    this._found = [];
    this._view = null;
  }

  _mount(root) {
    this._view = new ResonantView({
      markup: LibraryScanMarkup.MARKUP,
      templates: LibraryScanMarkup.TEMPLATES,
      state: {
        runLabel: LibraryScan.RUN_LABEL,
        scanning: false,
        pickers: typeof this._opts.pickDir === 'function' ? [{ key: 'pick' }] : [],
        note: this._text.note,
        bodyShown: false,
        body: [],
      },
      handlers: {
        run: () => this._runScan(),
        pick: () => this._pickAndScan(),
        importOne: (entry) => this._importAndRefresh(entry.index),
        importAll: (entry) => this._importAll(entry),
      },
    }).mount(root);
  }

  _api() {
    return this._opts.api || window.llmDiagAPI;
  }

  _refresh() {
    if (typeof this._opts.onRefresh === 'function') { this._opts.onRefresh(); return; }
    try { window.dispatchEvent(new Event('luma-models-changed')); } catch (_) {}
  }

  _importArgs(model) {
    if (typeof this._opts.importArgs === 'function') return this._opts.importArgs(model);
    return { sourcePath: model.path, fileName: model.file };
  }

  async _pickAndScan() {
    let dir = null;
    try { dir = await this._opts.pickDir(); } catch (_) { dir = null; }
    if (dir) await this._runScan({ roots: [dir] });
  }

  async _runScan(args) {
    const api = this._api();
    if (this._view.state.scanning || !api || typeof api.scanExistingLibraries !== 'function') return;
    this._view.set({ scanning: true, runLabel: 'Scanning...' });
    let result = null;
    try { result = await api.scanExistingLibraries(args); } catch (err) { result = { success: false, error: err && err.message }; }
    this._view.set({ scanning: false, runLabel: LibraryScan.RUN_LABEL });
    if (!result || result.success === false) {
      this._found = [];
      this._showBody(LibraryScanMarkup.failure(result && result.error));
      return;
    }
    const view = ExistingLibraryView.view(result, { limit: LibraryScan.VIEW_LIMIT });
    this._found = view.shown;
    this._showBody(LibraryScanMarkup.results(view, Array.isArray(result.skipped) ? result.skipped : [], this._text));
  }

  _showBody(entry) {
    this._view.set({ bodyShown: true, body: [entry] });
  }

  _rowAt(index) {
    const body = this._view.state.body[0];
    return body && body.rows ? body.rows[index] || null : null;
  }

  async _importAndRefresh(index) {
    if (await this._importOne(index)) this._refresh();
  }

  async _importAll(entry) {
    entry.busy = true;
    let any = false;
    for (let i = 0; i < this._found.length; i++) {
      const row = this._rowAt(i);
      if (row && row.done) continue;
      if (await this._importOne(i)) any = true;
    }
    this._view.state.body[0].importAlls = [];
    if (any) this._refresh();
  }

  async _importOne(index) {
    const api = this._api();
    const model = this._found[index];
    const row = this._rowAt(index);
    if (!model || !row || !api || typeof api.importExistingModel !== 'function') return false;
    const button = row.imports[0];
    if (button) Object.assign(button, { busy: true, label: 'Importing...' });
    let result = null;
    try { result = await api.importExistingModel(this._importArgs(model)); } catch (err) { result = { success: false, error: err && err.message }; }
    if (!result || !result.success) {
      if (button) Object.assign(button, { busy: false, label: 'Import' });
      row.status = (result && result.error) || 'Could not import that model.';
      return false;
    }
    Object.assign(row, { imports: [], done: true, status: result.mode === 'existing' ? 'Already in your models folder' : 'Added' });
    return true;
  }
}
