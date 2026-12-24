import ShowModelEvent from './ShowModelEvent.js';

export default class HubDownloadSource {
  static GROUP = 'llm';

  static WORDS = Object.freeze({ go: 'Download', done: 'Downloaded' });

  constructor(search) {
    this._search = search;
  }

  get group() {
    return HubDownloadSource.GROUP;
  }

  keyOf(sel) {
    return sel.mlx ? sel.repoId : sel.file;
  }

  isOf(record, sel) {
    return record.filename === this.keyOf(sel);
  }

  request(sel) {
    const args = sel.mlx
      ? { mlx: true, repoId: sel.repoId }
      : { url: sel.url, filename: sel.file, parts: sel.parts || undefined, totalBytes: sel.approxBytes };
    return this._search.api().downloadModel(args);
  }

  words() {
    return HubDownloadSource.WORDS;
  }

  has(sel) {
    return !!sel.installedPath;
  }

  canShow(sel, record) {
    return !!HubDownloadSource._pathOf(sel, record);
  }

  show(sel, record) {
    const filePath = HubDownloadSource._pathOf(sel, record);
    if (!filePath) return;
    this._search.close();
    ShowModelEvent.dispatch(window, filePath);
  }

  finished() {
    try { window.dispatchEvent(new CustomEvent('luma-models-changed')); } catch (_) {}
  }

  static _pathOf(sel, record) {
    return (record && record.savePath) || sel.installedPath || '';
  }
}
