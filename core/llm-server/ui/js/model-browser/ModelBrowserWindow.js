import ResonantView from '../resonant/ResonantView.js';
import ModalDockClient from '../modal/ModalDockClient.js';
import ModalStack from '../modal/ModalStack.js';
import DownloadsFollower from '../models/DownloadsFollower.js';
import ModelBrowserMarkup from './ModelBrowserMarkup.js';

export default class ModelBrowserWindow {
  static OVERLAY_CLASS = 'luma-modal-overlay ms-overlay';

  static DEBOUNCE_MS = 200;

  constructor({ onClosed = () => {} } = {}) {
    this._onClosed = onClosed;
    this.overlay = null;
    this._view = null;
    this._opened = false;
    this._dock = null;
    this._chipId = null;
    this._searchTimer = null;
    this._download = null;
    this.downloads = new DownloadsFollower(null);
    this._onKeydown = (event) => this._handleKeydown(event);
  }


  rootApi() {
    return null;
  }

  get title() {
    return '';
  }

  _spec() {
    return { markup: '', templates: {}, state: {}, handlers: {} };
  }

  _openName() {
    return '';
  }

  search() {}

  select(_itemId) {}

  prefetch(_itemId) {}

  pickVariant(_value) {}

  openLink(_url, _fromPageButton) {}

  pick() {
    return null;
  }

  markDownloaded(_pick) {}


  get view() {
    return this._view;
  }

  isOpen() {
    return this._opened;
  }

  get minimized() {
    return this._chipId != null;
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  setError(message) {
    if (this._view) this._view.state.error = message || '';
  }

  livePane() {
    const pane = this._view && this._view.state.pane;
    return pane && pane[0] && pane[0].kind === 'ready' ? pane[0] : null;
  }

  liveBar() {
    const pane = this.livePane();
    return pane && pane.bars[0] ? pane.bars[0] : null;
  }

  syncDownload() {
    if (this._download) this._download.sync();
  }

  close() {
    this._cancelSearchTimer();
    this.downloads.stop();
    document.removeEventListener('keydown', this._onKeydown);
    this._leaveRail();
    if (this._view) this._view.set({ shown: false });
    const wasOpen = this._opened;
    this._opened = false;
    if (wasOpen) this._onClosed(this);
  }

  minimize() {
    if (!this._opened || this.minimized || !this._dock || !this._dock.available) return;
    document.removeEventListener('keydown', this._onKeydown);
    this._view.set({ shown: false });
    this._chipId = this._dock.add({ title: this.railTitle(), restore: () => this.restore(), close: () => this.close() });
  }

  restore() {
    if (!this._opened || !this.minimized) return;
    this._leaveRail();
    ModalStack.raise(this.overlay);
    this._listenForEscape();
    this._view.set({ shown: true });
    this._focusSearchBox();
  }

  railTitle() {
    if (!this._opened) return this.title;
    const name = this._openName();
    if (name) return name;
    const query = String(this._view.state.query || '').trim();
    return query ? `${this.title}: ${query}` : this.title;
  }

  dispose() {
    this.close();
    if (this._view) this._view.unmount();
    if (this.overlay) this.overlay.remove();
    this._view = null;
    this.overlay = null;
  }


  _show(state = {}) {
    const spec = this._spec();
    if (!this._view) this._build(spec);
    this._dock = ModalDockClient.of(this.rootApi());
    this._leaveRail();
    this._opened = true;
    this._followDownloads();
    ModalStack.raise(this.overlay);
    this._listenForEscape();
    this._view.set({ shown: true, minimizable: this._dock.available, error: '', ...spec.state, ...state });
    this._focusSearchBox();
  }

  _debounceSearch() {
    this._cancelSearchTimer();
    this._searchTimer = setTimeout(() => { this._searchTimer = null; this.search(); }, this.constructor.DEBOUNCE_MS);
  }

  _cancelSearchTimer() {
    if (this._searchTimer) clearTimeout(this._searchTimer);
    this._searchTimer = null;
  }

  _showPaneFromTheTop() {
    this._view.flush();
    const scroller = this.overlay.querySelector('.ms-right');
    if (scroller) scroller.scrollTop = 0;
  }


  _build(spec) {
    this.overlay = document.createElement('div');
    this.overlay.className = this.constructor.OVERLAY_CLASS;
    this.overlay.setAttribute('res-attr', '{ hidden: !shown }');
    this.overlay.setAttribute('res-onclick', 'res.backdrop');
    document.body.appendChild(this.overlay);
    this._view = new ResonantView({
      markup: spec.markup,
      templates: { ...ModelBrowserMarkup.TEMPLATES, ...spec.templates },
      state: { shown: false, minimizable: false, error: '', ...spec.state },
      handlers: { ...this._sharedHandlers(), ...spec.handlers },
    }).mount(this.overlay);
  }

  _sharedHandlers() {
    return {
      close: () => this.close(),
      minimize: () => this.minimize(),
      backdrop: (_item, event) => { if (event && event.target === this.overlay) this.close(); },
      queryTyped: () => this._debounceSearch(),
      queryKey: (_item, event) => { if (event.key === 'Enter') { event.preventDefault(); this._cancelSearchTimer(); this.search(); } },
      refilter: () => this.search(),
      pickRow: (row) => this.select(row.itemId),
      hoverRow: (row) => { if (this._opened) this.prefetch(row.itemId); },
      pickVariant: (picker) => this.pickVariant(picker.value),
      openPage: (pane) => this.openLink(pane.pageUrl, true),
      cardClick: (_pane, event) => this._cardClick(event),
      download: () => this._download.start(),
      cancelDownload: () => this._download.cancel(),
      showModel: () => this._download.showModel(),
    };
  }

  _cardClick(event) {
    const link = event && event.target && event.target.closest ? event.target.closest('[data-href]') : null;
    if (!link) return;
    event.preventDefault();
    this.openLink(link.dataset.href, false);
  }

  _followDownloads() {
    this.downloads.stop();
    const api = this.rootApi();
    this.downloads = new DownloadsFollower((api && api.downloads) || null, () => this.syncDownload());
    this.downloads.start();
  }

  _listenForEscape() {
    document.removeEventListener('keydown', this._onKeydown);
    document.addEventListener('keydown', this._onKeydown);
  }

  _handleKeydown(event) {
    if (event.key !== 'Escape' || !this._opened || !ModalStack.isTopmost(this.overlay)) return;
    event.stopPropagation();
    this.close();
  }

  _leaveRail() {
    if (this._chipId == null) return;
    const chipId = this._chipId;
    this._chipId = null;
    this._dock.remove(chipId);
  }

  _focusSearchBox() {
    setTimeout(() => { const input = this.overlay && this.overlay.querySelector('.ms-search-in'); if (input) input.focus(); }, 30);
  }
}
