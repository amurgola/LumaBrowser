class MinimizedModals {
  static CHANGED_CHANNEL = 'core.modalDock.changed';
  static ACTION_CHANNEL = 'core.modalDock.action';
  static RESTORE = 'restore';
  static CLOSE = 'close';

  static MAX_PER_PAGE = 12;
  static MAX_TITLE = 80;
  static MAX_ID = 64;

  constructor({ getTabViewManager }) {
    this._tvm = getTabViewManager || (() => null);
    this._pages = new Map();
    this._rails = new Map();
    this._followed = new WeakSet();
  }

  set(page, entries) {
    const kept = MinimizedModals._clean(entries);
    if (kept.length) this._remember(page).entries = kept;
    else this._pages.delete(page.id);
    this._tellRails();
    return kept.length;
  }

  watch(rail) {
    if (!this._rails.has(rail.id)) {
      this._rails.set(rail.id, rail);
      rail.once('destroyed', () => this._rails.delete(rail.id));
    }
    return this._chipsFor(rail);
  }

  restore(key) {
    const found = this._find(key);
    if (!found) return false;
    const tvm = this._tvm();
    const tabId = tvm ? tvm.findTabIdByWebContents(found.page) : null;
    if (tabId != null) tvm.switchToTab(tabId);
    return this._tellPage(found, MinimizedModals.RESTORE);
  }

  close(key) {
    const found = this._find(key);
    return found ? this._tellPage(found, MinimizedModals.CLOSE) : false;
  }

  _remember(page) {
    let known = this._pages.get(page.id);
    if (known) return known;
    known = { page, entries: [] };
    this._pages.set(page.id, known);
    this._followEndOf(page);
    return known;
  }

  _followEndOf(page) {
    if (this._followed.has(page)) return;
    this._followed.add(page);
    const forget = () => { if (this._pages.delete(page.id)) this._tellRails(); };
    page.once('destroyed', forget);
    page.on('did-navigate', forget);
  }

  _tellPage({ page, entry }, action) {
    try {
      if (page.isDestroyed()) return false;
      page.send(MinimizedModals.ACTION_CHANNEL, { id: entry.id, action });
      return true;
    } catch (_) {
      return false;
    }
  }

  _tellRails() {
    for (const rail of this._rails.values()) {
      try { if (!rail.isDestroyed()) rail.send(MinimizedModals.CHANGED_CHANNEL, this._chipsFor(rail)); } catch (_) {}
    }
  }

  _chipsFor(rail) {
    const tvm = this._tvm();
    if (!tvm) return [];
    const windowId = tvm.windowIdForSender(rail);
    const chips = [];
    for (const { page, entries } of this._pages.values()) {
      if (tvm.windowIdOfTab(tvm.findTabIdByWebContents(page)) !== windowId) continue;
      for (const entry of entries) chips.push({ key: MinimizedModals._key(page, entry), title: entry.title });
    }
    return chips;
  }

  _find(key) {
    for (const { page, entries } of this._pages.values()) {
      const entry = entries.find((candidate) => MinimizedModals._key(page, candidate) === key);
      if (entry) return { page, entry };
    }
    return null;
  }

  static _key(page, entry) {
    return `${page.id}:${entry.id}`;
  }

  static _clean(entries) {
    const kept = [];
    for (const entry of Array.isArray(entries) ? entries : []) {
      const id = String((entry && entry.id) || '').slice(0, MinimizedModals.MAX_ID);
      if (!id || kept.some((known) => known.id === id)) continue;
      kept.push({ id, title: String((entry && entry.title) || '').trim().slice(0, MinimizedModals.MAX_TITLE) || 'Window' });
      if (kept.length === MinimizedModals.MAX_PER_PAGE) break;
    }
    return kept;
  }
}

module.exports = MinimizedModals;
