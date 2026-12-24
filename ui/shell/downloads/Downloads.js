import DownloadText from '../../downloads/DownloadText.js';
import DownloadsMenuSurface from './DownloadsMenuSurface.js';
import BoundElement from '../app/BoundElement.js';

export default class Downloads {
  static MENU_WIDTH = 320;

  constructor({ host, log }) {
    this._host = host;
    this._log = log;
    this._items = new Map();
    this.menuOpen = false;
    this._button = new BoundElement('downloadsBtn');
    host.onHide(() => { this.menuOpen = false; });
    host.addDismissExemption((e) => this.menuOpen && Downloads._button() && Downloads._button().contains(e.target));
  }

  get size() {
    return this._items.size;
  }

  static supported() {
    return !!(window.tabAPI && typeof window.tabAPI.onDownload === 'function');
  }

  install() {
    const btn = Downloads._button();
    if (btn) btn.addEventListener('click', () => this.toggleMenu());
    this.refreshButton();
    if (!Downloads.supported()) return;
    window.tabAPI.onDownload((p) => this.onEvent(p));
    if (typeof window.tabAPI.onDownloadsChanged === 'function') window.tabAPI.onDownloadsChanged(() => this._loadList());
    this._loadList();
  }

  openPage() {
    if (this.menuOpen) this._host.hide();
    if (window.tabAPI && typeof window.tabAPI.openDownloadsPage === 'function') window.tabAPI.openDownloadsPage();
  }

  _loadList() {
    if (typeof window.tabAPI.listDownloads !== 'function') return;
    window.tabAPI.listDownloads().then((list) => {
      this._items.clear();
      for (const d of (Array.isArray(list) ? list : [])) this._remember(d);
      this._repaint();
    }).catch(() => {});
  }

  onEvent(p) {
    const change = this._remember(p);
    if (!change) return;
    const { prev, next } = change;
    if (prev.state !== 'done' && next.state === 'done') this._log.add(`Download finished: ${next.filename || 'file'}`, 'success');
    else if (prev.state !== 'failed' && next.state === 'failed') this._log.add(`Download failed: ${next.filename || 'file'}`, 'error');
  }

  _remember(p) {
    if (!p || p.id == null) return null;
    const id = String(p.id);
    const prev = this._items.get(id) || { id, startedAt: Date.now() };
    const next = Object.assign({}, prev, p, { id });
    this._items.set(id, next);
    this._repaint();
    return { prev, next };
  }

  _repaint() {
    this.refreshButton();
    if (!this.menuOpen) return;
    if (this._items.size) this._host.redraw(DownloadsMenuSurface.build([...this._items.values()])); else this._host.hide();
  }

  refreshButton() {
    this._button.set(Downloads.buttonLook([...this._items.values()]));
  }

  static buttonLook(list) {
    const active = list.filter((d) => d.state === 'progress');
    const pct = active.length ? DownloadText.aggregatePercent(active) : 0;
    return {
      shown: list.some((d) => !d.restored),
      active: active.length > 0,
      ringState: Downloads._ringState(list, active),
      ring: `--dl-pct: ${pct}`,
      title: active.length ? `Downloads (${active.length} in progress${pct ? `, ${pct}%` : ''})` : 'Downloads (Ctrl+J)',
    };
  }

  static _ringState(list, active) {
    if (active.length) return active.some((d) => DownloadText.measured(d)) ? 'is-active' : 'is-active is-unsized';
    const ended = list.filter((d) => !d.restored && d.finishedAt).sort((a, b) => b.finishedAt - a.finishedAt)[0];
    return ended && ended.state === 'done' ? 'is-done' : '';
  }

  toggleMenu() {
    if (this.menuOpen) { this._host.hide(); return; }
    if (!this._items.size) { this._log.add('No downloads yet', 'info'); return; }
    this.showMenu();
  }

  showMenu() {
    const btn = Downloads._button();
    if (!btn || !window.chromeOverlayAPI) return;
    this._host.hide();
    const width = Downloads.MENU_WIDTH;
    const r = btn.getBoundingClientRect();
    const list = [...this._items.values()];
    this._host.show('settings-menu', {
      surface: DownloadsMenuSurface.build(list),
      x: r.right - width,
      y: r.bottom + 6,
      width,
      estHeight: Math.max(60, DownloadsMenuSurface.shown(list).length * 58 + 80),
    });
    this.menuOpen = true;
    this._host.armDismiss();
  }

  handleAction(payload) {
    const api = window.tabAPI || {};
    if (payload && payload.action === 'clear') { this._clearFinished(api); return; }
    if (payload && payload.action === 'all') { this.openPage(); return; }
    const id = payload && payload.id;
    const d = id != null ? this._items.get(String(id)) : null;
    if (!d) return;
    if (payload.action === 'open' && typeof api.openDownload === 'function') { api.openDownload(d.id); this._host.hide(); return; }
    if (payload.action === 'folder' && typeof api.showDownloadInFolder === 'function') { api.showDownloadInFolder(d.id); this._host.hide(); return; }
    if (payload.action === 'cancel' && typeof api.cancelDownload === 'function') api.cancelDownload(d.id);
  }

  _clearFinished(api) {
    for (const [id, d] of this._items) if (d.state !== 'progress') this._items.delete(id);
    if (typeof api.clearDownloads === 'function') api.clearDownloads();
    this._repaint();
  }

  static _button() {
    return document.getElementById('downloadsBtn');
  }
}
