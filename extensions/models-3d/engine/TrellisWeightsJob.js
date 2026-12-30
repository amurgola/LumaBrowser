const ModelDownload = require('../../../core/llm-server/models/ModelDownload');
const TrellisModels = require('./TrellisModels');

class TrellisWeightsJob {
  static ID = 'trellis2';

  constructor({ store, urlOf = (file) => TrellisModels.urlOf(file), startDownload = (options) => ModelDownload.start(options) }) {
    this._store = store;
    this._urlOf = urlOf;
    this._startDownload = startDownload;
    this._handle = null;
    this._canceled = false;
    const summary = store.summary();
    this._base = summary.presentBytes;
    this.state = { id: TrellisWeightsJob.ID, phase: 'download', file: '', received: summary.presentBytes, total: summary.totalBytes, bytesPerSec: 0, done: false, error: null };
  }

  start() {
    this.finished = this._run();
    return this;
  }

  cancel() {
    if (this.state.done) return false;
    this._canceled = true;
    if (this._handle) this._handle.cancel();
    return true;
  }

  async _run() {
    try {
      for (const entry of this._store.missing()) {
        if (this._canceled) break;
        await this._fetch(entry);
        this._base += entry.bytes;
      }
      this.state.phase = this._canceled ? 'canceled' : 'done';
    } catch (error) {
      this.state.phase = this._canceled ? 'canceled' : 'error';
      this.state.error = this._canceled ? null : error.message;
    } finally {
      this.state.done = true;
    }
  }

  async _fetch(entry) {
    this.state.file = entry.file;
    this._handle = this._startDownload({
      url: this._urlOf(entry.file),
      destPath: this._store.pathOf(entry.file),
      expectedSize: entry.bytes,
      expectedSha256: entry.sha256,
      onEvent: (type, payload) => this._onEvent(type, payload),
    });
    const result = await this._handle.promise;
    if (!result || !result.success) throw new Error(result && result.canceled ? 'The download was stopped.' : `${entry.file} could not be downloaded.`);
  }

  _onEvent(type, payload) {
    if (type === 'download') {
      Object.assign(this.state, { phase: 'download', received: this._base + (payload.received || 0), bytesPerSec: payload.bytesPerSec || 0 });
    } else if (type === 'verify') {
      this.state.phase = 'verify';
    }
  }
}

module.exports = TrellisWeightsJob;
