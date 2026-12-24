export default class CivitaiDownloadSource {
  static GROUP = 'image';

  static PAGE = /civitai\.com\/models\/(\d+)(?:[^#]*[?&]modelVersionId=(\d+))?/i;

  constructor(modal, panel) {
    this._modal = modal;
    this._panel = panel;
  }

  get group() {
    return CivitaiDownloadSource.GROUP;
  }

  keyOf(pick) {
    return `${pick.modelId}:${pick.versionId}`;
  }

  isOf(record, pick) {
    const ids = CivitaiDownloadSource.idsOf(record.url);
    return !!ids && ids.modelId === Number(pick.modelId) && ids.versionId === Number(pick.versionId);
  }

  request(pick) {
    const args = { modelId: Number(pick.modelId), versionId: Number(pick.versionId), fileId: pick.fileId ? Number(pick.fileId) : undefined };
    const api = this._panel.api();
    return pick.lora ? api.importLoraFromCivitai(args) : api.importModelFromCivitai(args);
  }

  words(pick) {
    return { go: pick.go, done: pick.done, note: pick.note };
  }

  has(pick) {
    return this._modal.holds(pick.versionId);
  }

  canShow(pick) {
    return !pick.lora;
  }

  async show(pick) {
    this._modal.close();
    const modelId = await this._modal.modelIdOf(pick);
    if (modelId) await this._panel.focusModel(modelId, 'tune');
  }

  answered(pick, result) {
    this._modal.noteAnswer(pick, result);
  }

  static idsOf(url) {
    const match = CivitaiDownloadSource.PAGE.exec(String(url || ''));
    return match ? { modelId: Number(match[1]), versionId: match[2] ? Number(match[2]) : null } : null;
  }
}
