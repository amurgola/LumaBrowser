import ImageModal from './ImageModal.js';
import LoraBaseNote from './LoraBaseNote.js';
import LoraCuratedList from './LoraCuratedList.js';
import LoraModalMarkup from './LoraModalMarkup.js';

export default class LoraModal extends ImageModal {
  static DEFAULT_WEIGHT = 1.0;

  constructor(panel) {
    super();
    this._panel = panel;
    this._library = [];
    this._attached = [];
  }

  api() {
    return this._panel.api();
  }

  async open(modelId) {
    if (this.isOpen()) return;
    this._readModel(modelId);
    this.show({
      markup: LoraModalMarkup.MARKUP,
      templates: LoraModalMarkup.TEMPLATES,
      state: {
        label: this._label, curated: [], attached: [], addValue: '', addOptions: LoraModalMarkup.addOptions([]),
        preset: !!this._defaults.distilledPreset, busy: false, saveLabel: 'Save',
      },
      handlers: this._handlers(),
    });
    this._curated = new LoraCuratedList(this);
    await this.refreshLoras();
    if (this.isOpen()) await this._curated.render();
  }

  _readModel(modelId) {
    const model = this._panel.store.findModel(modelId);
    this.modelId = modelId;
    this._label = (model && (model.label || model.id)) || modelId;
    this._defaults = (model && model.defaults) || (model && model.manifest && model.manifest.defaults) || {};
    this._attached = (Array.isArray(this._defaults.loras) ? this._defaults.loras : [])
      .filter((lora) => lora && lora.name)
      .map((lora) => ({ name: lora.name, weight: LoraModal.weightOf(lora.weight), ...(lora.highNoise ? { highNoise: true } : {}) }));
    this.family = (model && model.family) || (model && model.manifest && model.manifest.family) || null;
  }

  _handlers() {
    return {
      addPicked: () => this._addPicked(),
      removeLora: (row) => this._remove(row),
      weightChanged: (row, event) => this._onWeightChange(row, event),
      curatedClick: (row) => this._curated.click(row),
      importLora: () => this._importLora(),
      browseCivitai: () => this._browseCivitai(),
      save: () => this._save(),
    };
  }

  checkPreset() {
    this.view.state.preset = true;
  }

  async attached() {
    this.close();
    await this._panel.refreshModels();
  }

  async refreshLoras(addName, weight) {
    let loras = [];
    try { const result = await this.api().listLoras(); loras = (result && result.success && result.loras) || []; } catch (_) { loras = []; }
    if (!this.isOpen()) return;
    this._library = loras;
    if (addName) this._attach(addName, weight);
    this._paint();
  }

  lorasWith(entries) {
    const names = new Set(entries.map((entry) => entry.name));
    return [...this._attached.filter((lora) => !names.has(lora.name)), ...entries];
  }

  static weightOf(value) {
    const weight = parseFloat(value);
    return (Number.isFinite(weight) && weight > 0) ? weight : LoraModal.DEFAULT_WEIGHT;
  }

  _attach(name, weight) {
    this._attached = this.lorasWith([{ name, weight: LoraModal.weightOf(weight) }]);
  }

  _paint() {
    this.view.set({
      attached: this._attached.map((lora) => this._row(lora)),
      addOptions: LoraModalMarkup.addOptions(this._addGroups()),
      addValue: '',
    });
  }

  _row(lora) {
    const entry = this._library.find((row) => row.name === lora.name) || null;
    const title = (entry && entry.label) || lora.name;
    const note = LoraModal._noteOf(entry, this.family);
    return {
      key: lora.name,
      title,
      weightText: String(lora.weight),
      weightLabel: `Weight of ${title}`,
      chips: lora.highNoise ? [{ text: 'high noise' }] : [],
      notes: note.text ? [note] : [],
    };
  }

  static _noteOf(row, family) {
    if (!row) return { text: 'This LoRA is no longer in the library; it will be skipped until its file is back.', warn: true };
    const base = LoraBaseNote.describe(row, family);
    const trigger = row.trigger ? `Trigger words: ${row.trigger}` : '';
    return { text: [base.text, trigger].filter(Boolean).join(' '), warn: base.warn };
  }

  _addGroups() {
    const free = this._library.filter((row) => !this._attached.some((lora) => lora.name === row.name));
    if (!this.family) return [{ label: '', loras: free }];
    const fits = (row) => (row.families || []).includes(this.family);
    const unknown = (row) => !(row.families || []).length;
    return [
      { label: 'For this model', loras: free.filter(fits) },
      { label: 'Base not detected', loras: free.filter(unknown) },
      { label: 'Other architectures', loras: free.filter((row) => !fits(row) && !unknown(row)) },
    ];
  }

  _addPicked() {
    const name = this.view.state.addValue;
    if (!name) return;
    this._attach(name);
    this._paint();
  }

  _remove(row) {
    this._attached = this._attached.filter((lora) => lora.name !== row.key);
    this._paint();
  }

  _onWeightChange(row, event) {
    const lora = this._attached.find((entry) => entry.name === row.key);
    if (lora) lora.weight = LoraModal.weightOf(event.target.value);
  }

  async _importLora() {
    this.setError('');
    try {
      const result = await this.api().importLora();
      if (result && result.success && !result.canceled) await this.refreshLoras(result.name);
      else if (result && !result.success) this.setError(result.error || 'Import failed.');
    } catch (err) { this.setError(err.message); }
  }

  _browseCivitai() {
    this.setError('');
    this._panel.civitaiModal.open({
      type: 'LORA',
      family: this.family,
      onClose: (installedNames) => this._attachInstalled(installedNames),
    });
  }

  async _attachInstalled(names) {
    if (!this.isOpen()) return;
    await this.refreshLoras();
    if (!this.isOpen()) return;
    for (const name of names || []) if (this._library.some((row) => row.name === name)) this._attach(name);
    this._paint();
  }

  async _save() {
    this.setError('');
    const loras = this._attached.map((lora) => ({ ...lora }));
    this.view.set({ busy: true, saveLabel: 'Saving…' });
    try {
      const result = await this.api().setModelLoras({ id: this.modelId, loras, distilledPreset: !!this.view.state.preset });
      if (result && result.success === false) { this._saveFailed(result.error || 'Save failed.'); return; }
      await this.attached();
    } catch (err) { this._saveFailed(err.message); }
  }

  _saveFailed(message) {
    this.setError(message);
    this.view.set({ busy: false, saveLabel: 'Save' });
  }
}
