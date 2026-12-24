import ResonantView from '/llm-ui/js/resonant/ResonantView.js';
import DownloadGroups from './DownloadGroups.js';
import DownloadRowView from './DownloadRowView.js';

export default class DownloadsView {
  static EMPTY = 'Files you download will be listed here.';
  static NO_MATCH = (query) => `No downloads match "${query}".`;
  static MISSING_BRIDGE = 'This page must run inside a LumaBrowser tab.';
  static FILE_GONE = 'File not found. It may have been moved or deleted.';
  static LINK_COPIED = 'Link copied';
  static NOTICE_MS = 2400;

  static FINISHED = ['done', 'failed', 'cancelled'];

  static NOT_RESUMED = 'This download could not be resumed.';

  static DAY = '<section class="dl-day"><h2 class="dl-day-title" res-prop="label"></h2>'
    + '<ul class="dl-rows" res-prop="downloads" res-use="downloadRow" res-use-by="shape"></ul></section>';

  constructor(doc, bridge, { now = () => Date.now() } = {}) {
    this._doc = doc;
    this._bridge = bridge;
    this._now = now;
    this._downloads = new Map();
    this._noticeTimer = null;
    this._view = new ResonantView({
      templates: { downloadDay: DownloadsView.DAY, ...DownloadRowView.TEMPLATES },
      state: { query: '', groups: [], emptyText: '', canClear: false, notice: '', noticeShown: false },
      handlers: {
        search: () => this.render(),
        clear: () => this._bridge.clear(),
        open: (row) => this._reach(this._bridge.open(row.id)),
        act: (action) => this._act(action),
      },
    });
  }

  async start() {
    this._view.mount(this._doc.body);
    if (!this._bridge) return void this._view.set({ emptyText: DownloadsView.MISSING_BRIDGE });
    this._bridge.onEvent((event) => this._onEvent(event));
    await this.reload();
  }

  async reload() {
    const list = (await this._bridge.list()) || [];
    this._downloads = new Map(list.map((download) => [String(download.id), download]));
    this.render();
  }

  render() {
    const all = [...this._downloads.values()];
    const query = this._view.state.query;
    const groups = DownloadGroups.build(all, { query, now: this._now() });
    this._view.set({
      groups: groups.map((group) => DownloadsView._group(group)),
      emptyText: groups.length ? '' : DownloadsView._emptyText(query),
      canClear: all.some((download) => DownloadsView.FINISHED.includes(download.state)),
    });
  }

  settled() {
    return this._view.settled();
  }

  _onEvent(event) {
    if (!event || event.type !== 'download' || !event.download) return void this.reload();
    const id = String(event.download.id);
    this._downloads.set(id, { ...(this._downloads.get(id) || {}), ...event.download });
    this.render();
  }

  _act(action) {
    const id = action.downloadId;
    if (action.id === 'folder') return this._reach(this._bridge.show(id));
    if (action.id === 'copy') return this._copyLink(id);
    if (action.id === 'cancel') return this._bridge.cancel(id);
    if (action.id === 'pause') return this._bridge.pause(id);
    if (action.id === 'resume') return this._resume(id);
    if (action.id === 'remove') return this._remove(id);
    return undefined;
  }

  async _resume(id) {
    const result = await this._bridge.resume(id);
    if (result && result.success === false) this._say(result.error || DownloadsView.NOT_RESUMED);
  }

  async _reach(request) {
    const result = await request;
    if (result && result.success) return;
    this._say(DownloadsView.FILE_GONE);
    await this.reload();
  }

  async _copyLink(id) {
    const result = await this._bridge.copyLink(id);
    if (result && result.success) this._say(DownloadsView.LINK_COPIED);
  }

  _remove(id) {
    this._downloads.delete(id);
    this.render();
    this._bridge.remove(id);
  }

  static _group(group) {
    return { key: group.label, label: group.label, downloads: group.downloads.map((download) => DownloadRowView.row(download)) };
  }

  static _emptyText(query) {
    const trimmed = String(query || '').trim();
    return trimmed ? DownloadsView.NO_MATCH(trimmed) : DownloadsView.EMPTY;
  }

  _say(text) {
    const view = this._doc.defaultView;
    this._view.set({ notice: text, noticeShown: true });
    view.clearTimeout(this._noticeTimer);
    this._noticeTimer = view.setTimeout(() => { this._view.state.noticeShown = false; }, DownloadsView.NOTICE_MS);
  }
}
