import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import KeyboardHolder from '../keyboard/KeyboardHolder.js';

export default class FindBar {
  static DEBOUNCE_MS = 80;

  constructor({ store, bounds, closeEditBar }) {
    this._store = store;
    this._bounds = bounds;
    this._closeEditBar = closeEditBar;
    this._debounce = null;
    this._view = null;
  }

  install() {
    const bar = FindBar._bar();
    if (!bar) return;
    this._view = new ResonantView({
      state: { open: false, query: '', count: '', noMatch: false },
      handlers: {
        typed: () => this._onTyped(),
        keys: (item, event) => this._onKeydown(event),
        previous: () => this.step(false),
        next: () => this.step(true),
        close: () => this.close(true),
      },
    }).mount(bar);
    if (window.tabAPI && typeof window.tabAPI.onFoundInPage === 'function') {
      window.tabAPI.onFoundInPage((res) => this._onFound(res));
    }
  }

  isOpen() {
    return !!this._view && this._view.state.open;
  }

  static supported() {
    return !!(window.tabAPI && typeof window.tabAPI.findInPage === 'function');
  }

  open() {
    const tab = this._store.active();
    if (!this._view || !FindBar.supported()) return;
    if (!tab || (tab.kind || 'user') !== 'user') return;
    this._closeEditBar();
    this._view.state.open = true;
    this._view.flush();
    this._bounds.queue();
    FindBar._focusInput();
    const query = this._query();
    if (query.trim()) this.run(query, { findNext: false, forward: true });
  }

  close(clearSelection) {
    if (!this.isOpen()) return;
    this._view.state.open = false;
    this.setCount(null);
    const id = this._store.activeTabId;
    if (id != null && window.tabAPI && typeof window.tabAPI.stopFindInPage === 'function') {
      window.tabAPI.stopFindInPage(id, clearSelection ? 'clearSelection' : 'keepSelection');
    }
    if (clearSelection) KeyboardHolder.toPage();
    this._bounds.queue();
  }

  step(forward) {
    if (!this.isOpen()) { this.open(); return; }
    const query = this._query();
    if (!query.trim()) return;
    this.run(query, { forward, findNext: true });
  }

  run(text, { forward = true, findNext = false } = {}) {
    const q = text || '';
    const id = this._store.activeTabId;
    if (id == null || !FindBar.supported()) return;
    if (!q) {
      this.setCount(null);
      if (typeof window.tabAPI.stopFindInPage === 'function') window.tabAPI.stopFindInPage(id, 'clearSelection');
      return;
    }
    try { window.tabAPI.findInPage(id, q, { forward, findNext }); } catch (_) {}
  }

  setCount(res) {
    if (!this._view) return;
    const matches = res ? (res.matches || 0) : null;
    this._view.set({ count: FindBar._countText(res, matches), noMatch: matches === 0 });
    this._view.flush();
  }

  static _countText(res, matches) {
    if (!res) return '';
    return matches ? `${res.activeMatchOrdinal || 0} of ${matches}` : 'No matches';
  }

  static _bar() {
    return document.getElementById('findBar');
  }

  static _focusInput() {
    const input = document.getElementById('findInput');
    if (!input) return;
    KeyboardHolder.toChrome();
    input.focus();
    input.select();
  }

  _query() {
    return this._view ? String(this._view.state.query || '') : '';
  }

  _onTyped() {
    clearTimeout(this._debounce);
    this._debounce = setTimeout(() => this.run(this._query(), { forward: true, findNext: false }), FindBar.DEBOUNCE_MS);
  }

  _onKeydown(e) {
    if (e.key === 'Enter') { e.preventDefault(); this.step(!e.shiftKey); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.close(true); }
  }

  _onFound(res) {
    if (!res || (res.tabId != null && res.tabId !== this._store.activeTabId)) return;
    if (!this.isOpen()) return;
    this.setCount(res);
  }
}
