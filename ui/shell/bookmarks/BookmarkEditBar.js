import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class BookmarkEditBar {
  constructor({ tree, bounds, closeFindBar, refreshStar }) {
    this._tree = tree;
    this._bounds = bounds;
    this._closeFindBar = closeFindBar;
    this._refreshStar = refreshStar;
    this._view = null;
    this._nodeId = '';
    this._url = '';
  }

  install() {
    this._ensureView();
  }

  isOpen() {
    return !!this._view && this._view.state.open;
  }

  open(node, tab, added) {
    if (!this._ensureView()) return;
    this._closeFindBar();
    this._nodeId = node ? node.id : '';
    this._url = tab.url;
    this._fill(node, tab, added);
    this._bounds.queue();
    BookmarkEditBar._focusName();
  }

  close() {
    if (!this.isOpen()) return;
    this._view.state.open = false;
    this._view.flush();
    this._bounds.queue();
  }

  async save() {
    if (!this._view || !window.bookmarksAPI) return;
    const name = String(this._view.state.name || '').trim();
    const folder = this._view.state.folder || '';
    const node = this._nodeId ? this._tree.findById(this._nodeId) : null;
    try {
      if (node) await BookmarkEditBar._applyEdits(node, name, folder);
    } catch (e) { console.warn('save bookmark failed:', e.message); }
    this.close();
    this._tree.reload();
  }

  async remove() {
    if (!this._view || !window.bookmarksAPI) return;
    const url = this._url;
    try {
      if (this._nodeId) await window.bookmarksAPI.remove(this._nodeId);
      else if (url) await window.bookmarksAPI.toggleUrl(url, '');
    } catch (e) { console.warn('remove bookmark failed:', e.message); }
    this.close();
    await this._tree.reload();
    this._refreshStar(url);
  }

  static _bar() {
    return document.getElementById('bookmarkEditBar');
  }

  static _focusName() {
    const name = document.getElementById('bmEditName');
    if (name) { name.focus(); name.select(); }
  }

  static async _applyEdits(node, name, folder) {
    if (name && name !== node.title) await window.bookmarksAPI.update(node.id, { title: name });
    if (folder !== (node.parentId || '')) await window.bookmarksAPI.move(node.id, folder || null);
  }

  _ensureView() {
    if (this._view) return true;
    const bar = BookmarkEditBar._bar();
    if (!bar) return false;
    this._view = new ResonantView({
      state: { open: false, status: '', name: '', folder: '', folderChoices: [] },
      handlers: {
        save: () => this.save(),
        remove: () => this.remove(),
        close: () => this.close(),
        keys: (item, event) => this._onKey(event),
      },
    }).mount(bar);
    return true;
  }

  _fill(node, tab, added) {
    const folderChoices = this._tree.folderChoices();
    const parentId = node && node.parentId ? node.parentId : '';
    this._view.set({
      status: added ? 'Bookmark added' : 'Edit bookmark',
      name: (node && node.title) || tab.title || tab.url,
      folderChoices,
      folder: folderChoices.some((choice) => choice.value === parentId) ? parentId : '',
      open: true,
    });
    this._view.flush();
  }

  _onKey(event) {
    if (event.key === 'Enter' && event.target && event.target.id === 'bmEditName') { event.preventDefault(); this.save(); }
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); this.close(); }
  }
}
