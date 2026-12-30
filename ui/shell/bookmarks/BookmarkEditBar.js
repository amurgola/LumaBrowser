import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import MenuButton from '../overlay/MenuButton.js';

export default class BookmarkEditBar {
  static CHECK_MARK = '\u2713';

  constructor({ tree, bounds, popupMenu, host, closeFindBar, refreshStar }) {
    this._tree = tree;
    this._bounds = bounds;
    this._closeFindBar = closeFindBar;
    this._refreshStar = refreshStar;
    this._view = null;
    this._nodeId = '';
    this._url = '';
    this._folderMenu = new MenuButton({
      popupMenu, host, element: () => document.getElementById('bmEditFolder'),
      onToggle: (open) => { if (this._view) this._view.state.pickingFolder = open; },
    });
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
    this._folderMenu.close();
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
      state: { open: false, status: '', name: '', folder: '', folderName: '', pickingFolder: false },
      handlers: {
        save: () => this.save(),
        remove: () => this.remove(),
        pickFolder: () => this._toggleFolderMenu(),
        close: () => this.close(),
        keys: (item, event) => this._onKey(event),
      },
    }).mount(bar);
    return true;
  }

  _fill(node, tab, added) {
    this._view.set({
      status: added ? 'Bookmark added' : 'Edit bookmark',
      name: (node && node.title) || tab.title || tab.url,
      open: true,
    });
    this._chooseFolder(node && node.parentId ? node.parentId : '');
    this._view.flush();
  }

  _chooseFolder(folderId) {
    const choices = this._tree.folderChoices();
    const chosen = choices.find((choice) => choice.value === folderId) || choices[0];
    this._view.set({ folder: chosen.value, folderName: chosen.label });
  }

  _toggleFolderMenu() {
    if (this._folderMenu.isOpen()) { this._folderMenu.close(); return; }
    const choices = this._tree.folderChoices();
    const items = choices.map(({ value, label }) => (
      { action: `folder-${value}`, label, check: value === this._view.state.folder, checkLabel: BookmarkEditBar.CHECK_MARK }));
    const actions = Object.fromEntries(choices.map(({ value }) => [`folder-${value}`, () => this._chooseFolder(value)]));
    this._folderMenu.open(items, actions);
  }

  _onKey(event) {
    if (event.key === 'Enter' && event.target && event.target.id === 'bmEditName') { event.preventDefault(); this.save(); }
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); this.close(); }
  }
}
