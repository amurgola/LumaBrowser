import ImageModal from '../../image-setup/ImageModal.js';
import DrafterModalMarkup from './DrafterModalMarkup.js';
import LlmModelRow from './LlmModelRow.js';

export default class DrafterModal extends ImageModal {
  constructor(ctx, downloads) {
    super();
    this._ctx = ctx;
    this._downloads = downloads;
    this._model = null;
  }

  open(key) {
    if (this.isOpen()) return false;
    const scan = this._ctx.library && this._ctx.library.scan;
    const model = ((scan && scan.models) || []).find((m) => LlmModelRow.nameKey(m) === key);
    if (!model) return false;
    this._model = model;
    const options = DrafterModalMarkup.options(model, (scan && scan.drafters) || []);
    const saved = DrafterModalMarkup.selectedValue(model);
    this.show({
      markup: DrafterModalMarkup.MARKUP,
      templates: DrafterModalMarkup.TEMPLATES,
      state: {
        label: model.displayName || model.name,
        curated: DrafterModalMarkup.curated(model.drafterOffer || null),
        options,
        choice: options.some((option) => option.value === saved) ? saved : DrafterModalMarkup.AUTO,
        busy: false,
        saveLabel: 'Save',
      },
      handlers: { save: () => this._save(), download: (entry) => { if (!entry.disabled) this._download(); } },
    });
    return true;
  }

  _download() {
    const m = this._model;
    const offer = m && m.drafterOffer;
    if (!offer || this._downloads.busy) { this.setError(this._downloads.busy ? 'Another drafter download is running.' : ''); return; }
    this.close();
    this._downloads.start(LlmModelRow.nameKey(m), offer.id, LlmModelRow.weightsPath(m) || '');
  }

  static choiceOf(value) {
    if (value === DrafterModalMarkup.AUTO || !value) return 'auto';
    if (value === DrafterModalMarkup.OFF) return 'off';
    if (value === DrafterModalMarkup.MTP) return 'mtp';
    return { path: value };
  }

  async _save() {
    this.setError('');
    const api = this._ctx.api;
    if (!api || !api.setModelDrafter) { this.setError('Saving a drafter choice is unavailable.'); return; }
    this.view.set({ busy: true, saveLabel: 'Saving…' });
    try {
      const choice = DrafterModal.choiceOf(this.view.state.choice);
      const res = await api.setModelDrafter({ key: LlmModelRow.nameKey(this._model), choice });
      if (!res || res.success === false) { this._saveFailed((res && res.error) || 'Save failed.'); return; }
      this.close();
      this._ctx.refreshLibrary();
    } catch (err) {
      this._saveFailed(err.message);
    }
  }

  _saveFailed(message) {
    this.setError(message);
    if (this.view) this.view.set({ busy: false, saveLabel: 'Save' });
  }
}
