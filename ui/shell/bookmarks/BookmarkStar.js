import BoundElement from '../app/BoundElement.js';

export default class BookmarkStar {
  static FILLED = 'i-star-filled';

  static EMPTY = 'i-star';

  constructor({ tree, store, editBar }) {
    this._tree = tree;
    this._store = store;
    this._editBar = editBar;
    this._star = new BoundElement('bookmarkStarBtn');
    this._pressed = false;
    this.btn = null;
  }

  install() {
    this.btn = document.getElementById('bookmarkStarBtn');
    if (this.btn) this.btn.addEventListener('click', () => this.clicked());
  }

  static isWebUrl(url) {
    return /^https?:\/\//i.test(url || '');
  }

  async refresh(url) {
    if (!this.btn || !window.bookmarksAPI) return;
    const active = this._store.active();
    const target = url || (active && active.url) || '';
    if (!BookmarkStar.isWebUrl(target)) {
      this._show(false, false);
      return;
    }
    this._show(true, this._pressed);
    try {
      this._show(true, !!(await window.bookmarksAPI.isBookmarked(target)));
    } catch (_) {}
  }

  async clicked() {
    if (!window.bookmarksAPI) return;
    const tab = this._store.active();
    if (!tab || !BookmarkStar.isWebUrl(tab.url)) return;
    if (this._editBar.isOpen()) { this._editBar.close(); return; }
    let node = this._tree.findByUrl(tab.url);
    let added = false;
    if (!node) {
      try {
        await window.bookmarksAPI.toggleUrl(tab.url, tab.title);
        added = true;
        await this._tree.reload();
        node = this._tree.findByUrl(tab.url);
      } catch (e) { console.warn('add bookmark failed:', e.message); return; }
    }
    await this.refresh(tab.url);
    this._editBar.open(node, tab, added);
  }

  _show(web, pressed) {
    this._pressed = pressed;
    this._star.set({ web, pressed, glyph: `#${pressed ? BookmarkStar.FILLED : BookmarkStar.EMPTY}` });
  }
}
