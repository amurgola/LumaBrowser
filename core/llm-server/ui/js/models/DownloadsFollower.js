export default class DownloadsFollower {
  constructor(downloads, onChange = () => {}) {
    this._downloads = downloads || null;
    this._onChange = onChange;
    this._records = new Map();
    this._off = null;
  }

  async start() {
    if (!this._downloads || this._off) return;
    const off = this._downloads.onEvent((event) => this._onEvent(event));
    this._off = typeof off === 'function' ? off : () => {};
    await this._reload();
  }

  stop() {
    if (this._off) { try { this._off(); } catch (_) {} }
    this._off = null;
  }

  newest(matches) {
    let found = null;
    for (const record of this._records.values()) {
      if (matches(record) && (!found || (record.startedAt || 0) >= (found.startedAt || 0))) found = record;
    }
    return found;
  }

  _onEvent(event) {
    if (!this._off) return;
    if (!event || event.type !== 'download' || !event.download) { this._reload(); return; }
    this._records.set(String(event.download.id), event.download);
    this._onChange();
  }

  async _reload() {
    let list = [];
    try { list = await this._downloads.list(); } catch (_) { list = []; }
    if (!Array.isArray(list)) list = [];
    this._records = new Map(list.map((record) => [String(record.id), record]));
    this._onChange();
  }
}
