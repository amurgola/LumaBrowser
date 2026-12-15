import ByteFormatter from '../format/ByteFormatter.js';

export default class LoraCuratedList {
  constructor(modal) {
    this._modal = modal;
    this._entries = [];
  }

  static buttonLabel(entry) {
    if (entry.pair) return entry.installed ? 'Attach pair' : 'Download & attach';
    return entry.installed ? 'In library' : 'Download';
  }

  async render() {
    const api = this._modal.api();
    if (!this._modal.family || !api.loraCatalog) return;
    this._entries = await this._load(api);
    if (this._modal.view) this._modal.view.state.curated = this._entries.map(LoraCuratedList.row);
  }

  async _load(api) {
    try {
      const result = await api.loraCatalog();
      return ((result && result.success && result.loras) || []).filter((l) => l.family === this._modal.family);
    } catch (_) { return []; }
  }

  static row(entry) {
    return {
      key: entry.id,
      text: `${entry.label} · ${ByteFormatter.bytes(entry.approxBytes || 0)}`,
      blurb: entry.blurb || '',
      buttonLabel: LoraCuratedList.buttonLabel(entry),
      disabled: !!(entry.installed && !entry.pair),
    };
  }

  async click(row) {
    this._modal.setError('');
    const entry = this._entries.find((l) => l.id === row.key);
    const show = (buttonLabel, disabled) => { row.buttonLabel = buttonLabel; row.disabled = disabled; };
    const reset = () => show(LoraCuratedList.buttonLabel(entry || {}), false);
    show(entry && entry.installed ? 'Attaching…' : 'Downloading…', true);
    try {
      if (!entry) { reset(); return; }
      if (!entry.installed && !(await this._download(entry, reset))) return;
      if (entry.pair) { await this._attachPair(row, entry, reset); return; }
      await this._modal.refreshLoras(entry.name, entry.weight);
      if (entry.preset) this._modal.checkPreset();
      await this.render();
    } catch (err) {
      this._modal.setError(err.message);
      reset();
    }
  }

  async _download(entry, reset) {
    const result = await this._modal.api().downloadLora({ id: entry.id });
    if (result && result.success) return true;
    if (result && !result.canceled) this._modal.setError(result.error || 'Download failed.');
    reset();
    return false;
  }

  async _attachPair(row, entry, reset) {
    row.buttonLabel = 'Attaching…';
    const weight = (typeof entry.weight === 'number' && entry.weight > 0) ? entry.weight : 1.0;
    const pair = (entry.attach || []).map((a) => ({ name: a.name, weight, ...(a.highNoise ? { highNoise: true } : {}) }));
    const loras = this._modal.lorasWith(pair);
    const result = await this._modal.api().setModelLoras({
      id: this._modal.modelId, loras, distilledPreset: true, preset: entry.preset || null,
    });
    if (result && result.success === false) { this._modal.setError(result.error || 'Attach failed.'); reset(); return; }
    await this._modal.attached();
  }
}
