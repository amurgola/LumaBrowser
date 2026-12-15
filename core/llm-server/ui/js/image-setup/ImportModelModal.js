import ByteFormatter from '../format/ByteFormatter.js';
import HfRepoUrl from './HfRepoUrl.js';
import ImageModal from './ImageModal.js';
import ImportModelMarkup from './ImportModelMarkup.js';

export default class ImportModelModal extends ImageModal {
  constructor(panel) {
    super();
    this._panel = panel;
  }

  open() {
    if (this.isOpen()) return;
    this._pickedFile = null;
    this._profilesByBase = {};
    this.show({ markup: ImportModelMarkup.MARKUP, state: ImportModelModal._initialState(), handlers: this._handlers() });
    this._loadProfiles();
  }

  static _initialState() {
    return {
      name: '',
      baseType: ImportModelMarkup.BASES[0].value,
      baseOptions: ImportModelMarkup.BASES,
      styleOptions: [],
      promptStyle: '',
      tab: 'url',
      url: '',
      fileName: 'No file picked yet',
      filePath: '',
      busy: false,
      submitLabel: 'Import',
    };
  }

  _handlers() {
    return {
      setTab: (_item, event) => { this.view.set({ tab: event.currentTarget.dataset.tab, error: '' }); },
      baseChanged: () => this._populateStyles(),
      pickFile: () => this._pickFile(),
      submit: () => this._onSubmit(),
    };
  }

  _populateStyles() {
    const list = this._profilesByBase[this.view.state.baseType] || [];
    const styleOptions = list.map((profile) => ({ value: profile.id, label: profile.label }));
    const current = styleOptions.some((option) => option.value === this.view.state.promptStyle);
    this.view.set({ styleOptions, promptStyle: current ? this.view.state.promptStyle : (styleOptions[0] ? styleOptions[0].value : '') });
  }

  async _loadProfiles() {
    try {
      const api = this._panel.api();
      if (!api.getPromptProfiles) return;
      const result = await api.getPromptProfiles();
      if (!result || !result.success || !this.view) return;
      this._profilesByBase = result.byBase || {};
      this._populateStyles();
    } catch (_) {}
  }

  async _pickFile() {
    this.setError('');
    try {
      const result = await this._panel.api().pickImportFile();
      if (result && result.success && !result.canceled) {
        this._pickedFile = { filePath: result.filePath, bytes: result.bytes || 0 };
        const fileName = `${result.filePath.split(/[\\/]/).pop()} (${ByteFormatter.bytes(result.bytes || 0)})`;
        this.view.set({ fileName, filePath: result.filePath });
      } else if (result && !result.success) {
        this.setError(result.error || 'Could not open file picker.');
      }
    } catch (err) { this.setError(err.message); }
  }

  async _onSubmit() {
    this.setError('');
    const form = this._readForm();
    if (!form.name && !form.isRepo) { this.setError('Display name is required.'); return; }
    this.view.set({ busy: true, submitLabel: 'Starting…' });
    this._panel.store.downloadError = null;
    try {
      const result = await this._request(form);
      if (result === null) return;
      if (result && result.success === false && !result.canceled) { this._fail(result.error || 'Import failed.'); return; }
      this.close();
    } catch (err) {
      this._fail(err.message || 'Import request failed.');
    }
  }

  _readForm() {
    const state = this.view.state;
    const url = state.tab === 'url' ? String(state.url || '').trim() : '';
    return {
      name: String(state.name || '').trim(),
      baseType: state.baseType,
      loaderFlag: undefined,
      promptStyle: state.styleOptions.length ? (state.promptStyle || undefined) : undefined,
      url,
      isRepo: HfRepoUrl.isRepoUrl(url),
    };
  }

  async _request(form) {
    const api = this._panel.api();
    const { name, baseType, loaderFlag, promptStyle } = form;
    if (this.view.state.tab === 'url') {
      if (!form.url) { this._fail('A download URL is required.'); return null; }
      if (form.isRepo) return api.importModelFromRepo({ url: form.url });
      return api.importModelFromUrl({ name, url: form.url, baseType, loaderFlag, promptStyle });
    }
    if (!this._pickedFile) { this._fail('Pick a local file first.'); return null; }
    return api.importModelFromFile({ name, filePath: this._pickedFile.filePath, baseType, loaderFlag, promptStyle });
  }

  _fail(message) {
    this.setError(message);
    if (this.view) this.view.set({ busy: false, submitLabel: 'Import' });
  }
}
