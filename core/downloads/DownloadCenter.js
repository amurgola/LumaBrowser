const EventEmitter = require('events');
const DownloadSource = require('./DownloadSource');
const WebDownloadSource = require('./WebDownloadSource');
const ModelDownloadSource = require('./ModelDownloadSource');

class DownloadCenter extends EventEmitter {
  static SEPARATOR = ':';
  static NOT_FOUND = 'Download not found';
  static _shared = null;

  static shared() {
    if (!DownloadCenter._shared) DownloadCenter._shared = new DownloadCenter([new WebDownloadSource(), new ModelDownloadSource()]);
    return DownloadCenter._shared;
  }

  constructor(sources = []) {
    super();
    this._sources = new Map();
    for (const source of sources) this.add(source);
  }

  add(source) {
    this._sources.set(source.id, source);
    source.on('download', (record) => this.emit('download', DownloadCenter._listed(source, record)));
    source.on('changed', () => this.emit('changed'));
    return source;
  }

  source(id) {
    return this._sources.get(id) || null;
  }

  get web() {
    return this.source(WebDownloadSource.ID);
  }

  get models() {
    return this.source(ModelDownloadSource.ID);
  }

  list() {
    const records = [];
    for (const source of this._sources.values()) {
      for (const record of source.list()) records.push(DownloadCenter._listed(source, record));
    }
    return records.sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0));
  }

  get(id) {
    return this.list().find((record) => record.id === String(id)) || null;
  }

  open(id) { return this._act('open', id); }

  showInFolder(id) { return this._act('show', id); }

  copyLink(id) { return this._act('copy', id); }

  cancel(id) { return this._act('cancel', id); }

  pause(id) { return this._act('pause', id); }

  resume(id) { return this._act('resume', id); }

  remove(id) { return this._act('remove', id); }

  clearFinished() {
    for (const source of this._sources.values()) source.clearFinished();
    return DownloadSource.OK;
  }

  async _act(action, id) {
    const [sourceId, localId] = DownloadCenter._parts(id);
    const source = this._sources.get(sourceId);
    if (!source) return DownloadSource.refused(DownloadCenter.NOT_FOUND);
    try {
      return (await source.act(action, localId)) || DownloadSource.OK;
    } catch (error) {
      return DownloadSource.refused((error && error.message) || String(error));
    }
  }

  static _listed(source, record) {
    return { ...record, id: `${source.id}${DownloadCenter.SEPARATOR}${record.id}`, source: source.id };
  }

  static _parts(id) {
    const text = String(id == null ? '' : id);
    const at = text.indexOf(DownloadCenter.SEPARATOR);
    return at < 0 ? ['', text] : [text.slice(0, at), text.slice(at + 1)];
  }
}

module.exports = DownloadCenter;
