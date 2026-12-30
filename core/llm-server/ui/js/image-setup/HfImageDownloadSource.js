export default class HfImageDownloadSource {
  static GROUP = 'image';

  constructor(modal, panel) {
    this._modal = modal;
    this._panel = panel;
  }

  get group() {
    return HfImageDownloadSource.GROUP;
  }

  keyOf(pick) {
    return pick.key;
  }

  isOf(record, pick) {
    if (pick.catalog) return !record.url && record.filename === pick.catalog.id;
    return record.url === pick.pageUrl && record.filename === pick.file;
  }

  request(pick) {
    const api = this._panel.api();
    if (pick.catalog) return api.downloadModel({ id: pick.catalog.id, quant: pick.catalog.quant || undefined });
    return api.importModelFromRepo({ url: pick.pageUrl, file: pick.path });
  }

  words(pick) {
    return { go: pick.go, done: pick.done, note: pick.note };
  }

  has(pick) {
    return this._modal.holds(pick);
  }

  canShow() {
    return true;
  }

  async show(pick) {
    this._modal.close();
    const modelId = await this._modal.modelIdOf(pick);
    if (modelId) await this._panel.focusModel(modelId, pick.catalog ? null : 'tune');
  }

  answered(pick, result) {
    this._modal.noteAnswer(pick, result);
  }
}
