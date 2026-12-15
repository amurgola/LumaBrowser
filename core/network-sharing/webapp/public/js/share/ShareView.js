import ResonantView from '../../../../../llm-server/ui/js/resonant/ResonantView.js';
import ShareArtifacts from './ShareArtifacts.js';
import ShareTurnView from './ShareTurnView.js';

export default class ShareView {
  static TITLE = 'Shared conversation';
  static LOADING = 'Loading conversation…';
  static GONE = 'This share link is no longer available.';
  static EMPTY = 'This conversation has no messages.';
  static UNRENDERABLE = 'This conversation could not be rendered.';
  static EXPORT_FOOT = 'Exported from LumaBrowser';

  constructor({ win = window, doc = document } = {}) {
    this._win = win;
    this._doc = doc;
    this._exportData = ShareView.exportData(win);
    this._base = String(win.location.pathname || '').replace(/\/+$/, '');
    this._turns = new ShareTurnView(new ShareArtifacts({ base: this._base, exportMode: !!this._exportData }));
    this._view = new ResonantView({
      templates: ShareTurnView.TEMPLATES,
      handlers: ShareTurnView.handlers(() => this._view.flush()),
      state: { title: ShareView.TITLE, meta: '', badge: 'read-only', foot: 'Shared from LumaBrowser', turns: [ShareTurnView.status(ShareView.LOADING)] },
    }).mount(doc.querySelector('.sv-wrap'));
    this._view.flush();
  }

  static exportData(win) {
    const data = win.__LUMA_EXPORT__;
    return data && typeof data === 'object' ? data : null;
  }

  async start() {
    if (this._exportData) return this._renderExport();
    try {
      const res = await this._win.fetch(this._base + '/data', { cache: 'no-store' });
      if (!res.ok) throw new Error('gone');
      this.render(await res.json());
    } catch (_) {
      this.fail(ShareView.GONE);
    }
    return undefined;
  }

  render(data) {
    if (!data || !data.success) throw new Error('gone');
    const conv = data.conversation || {};
    this._doc.title = (conv.title || ShareView.TITLE) + ' - LumaBrowser';
    this._view.set({ title: conv.title || ShareView.TITLE, meta: ShareView._when(conv) });
    if (this._exportData) this._view.set({ badge: ShareView._exportStamp(data.exportedAt), foot: ShareView.EXPORT_FOOT });
    const messages = (Array.isArray(data.messages) ? data.messages : []).filter((m) => m.role === 'user' || m.role === 'assistant');
    if (!messages.length) return this.fail(ShareView.EMPTY);
    const rows = messages.map((m, index) => this._turns.row(m, index));
    this._draw(rows);
    return undefined;
  }

  fail(message) {
    this._draw([ShareTurnView.status(message)]);
  }

  _renderExport() {
    try {
      this.render(this._exportData);
    } catch (_) {
      this.fail(ShareView.UNRENDERABLE);
    }
  }

  _draw(turns) {
    this._view.set({ turns });
    this._view.flush();
  }

  static _when(conv) {
    const when = conv.updatedAt || conv.createdAt;
    if (!when) return '';
    try {
      return new Date(when).toLocaleString();
    } catch (_) {
      return '';
    }
  }

  static _exportStamp(exportedAt) {
    let stamp = '';
    try {
      stamp = exportedAt ? new Date(exportedAt).toLocaleDateString() : '';
    } catch (_) {
      stamp = '';
    }
    return stamp ? 'exported ' + stamp : 'exported';
  }
}
