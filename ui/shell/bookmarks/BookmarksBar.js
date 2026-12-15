import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import FaviconTemplates from '../favicons/FaviconTemplates.js';

export default class BookmarksBar {
  static EMPTY_TEXT = 'No bookmarks yet. Click the star in the address bar to add this page.';

  static OVERFLOW_GLYPH = String.fromCharCode(0xbb);

  static CARET_GLYPH = String.fromCharCode(0x25be);

  static RESIZE_DEBOUNCE_MS = 80;

  static OVERFLOW_KEY = 'overflow';

  static ITEM_BINDINGS = 'draggable="true" res-display="!hidden" res-style="dropTarget ? \'bd-drop-target\' : \'\'" '
    + 'res-oncontextmenu="res.contextMenu" res-ondragstart="res.dragStart" res-ondragend="res.dragEnd" '
    + 'res-ondragover="res.dragOver" res-ondragleave="res.dragLeave" res-ondrop="res.drop"';

  static BOOKMARK = `<button class="bookmark-item" ${BookmarksBar.ITEM_BINDINGS} res-onclick="res.open" `
    + 'res-attr="{ \'data-id\': id, \'data-type\': type, title: url }">'
    + `${FaviconTemplates.ICON}<span class="bookmark-label" res-prop="label"></span></button>`;

  static FOLDER = `<button class="bookmark-item bd-folder" ${BookmarksBar.ITEM_BINDINGS} res-onclick="res.openFolder" `
    + 'res-attr="{ \'data-id\': id, \'data-type\': type }">'
    + FaviconTemplates.FOLDER_ICON
    + `<span class="bookmark-label" res-prop="label"></span><span class="bd-caret">${BookmarksBar.CARET_GLYPH}</span></button>`;

  static OVERFLOW = '<button class="bookmark-item bookmarks-overflow-btn" title="More bookmarks" aria-label="More bookmarks" '
    + `res-display="!hidden" res-onclick="res.openOverflow">${BookmarksBar.OVERFLOW_GLYPH}</button>`;

  constructor({ tree, favicons, folderMenu, contextMenu, dragDrop, tabActions, bounds }) {
    this._tree = tree;
    this._favicons = favicons;
    this._folderMenu = folderMenu;
    this._contextMenu = contextMenu;
    this._dragDrop = dragDrop;
    this._tabActions = tabActions;
    this._bounds = bounds;
    this._view = null;
    this.overflowNodes = [];
  }

  install() {
    const host = BookmarksBar._host();
    if (!host || typeof ResizeObserver !== 'function') return;
    let timer = null;
    new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (this._tree.nodes.length) this.render(); }, BookmarksBar.RESIZE_DEBOUNCE_MS);
    }).observe(host);
  }

  render() {
    if (!this._ensureView()) return;
    this._view.set({ items: this._rows() });
    this._view.flush();
    if (!this._tree.nodes.length) return;
    this.collapseOverflow();
    this._favicons.prefetch(this._tree.urls()).then((changed) => { if (changed) this.render(); });
  }

  collapseOverflow() {
    const host = BookmarksBar._host();
    if (!host || !this._view) return;
    this.overflowNodes = [];
    const items = this._view.state.items;
    if (!items.length) return;
    for (const row of items) row.hidden = row.key === BookmarksBar.OVERFLOW_KEY;
    if (!BookmarksBar._overflows(host, this._view)) return;
    items[items.length - 1].hidden = false;
    for (let i = items.length - 2; i >= 0 && BookmarksBar._overflows(host, this._view); i--) {
      items[i].hidden = true;
      this.overflowNodes.unshift(this._tree.nodes[i]);
    }
    this._view.flush();
  }

  applyVisibility(show) {
    if (this._ensureView()) this._view.set({ barHidden: !show }).flush();
    this._bounds.queue();
  }

  static _host() {
    return document.getElementById('bookmarksBarItems');
  }

  static _overflows(host, view) {
    view.flush();
    return host.scrollWidth > host.clientWidth + 1;
  }

  _ensureView() {
    if (this._view) return true;
    const bar = document.getElementById('bookmarksBar');
    if (!bar || !BookmarksBar._host()) return false;
    this._view = new ResonantView({
      templates: {
        barItem: BookmarksBar.BOOKMARK,
        'barItem:folder': BookmarksBar.FOLDER,
        'barItem:overflow': BookmarksBar.OVERFLOW,
        barEmpty: `<span class="bookmarks-bar-empty">${BookmarksBar.EMPTY_TEXT}</span>`,
      },
      state: { items: [], barHidden: false },
      handlers: this._handlers(),
    }).mount(bar);
    return true;
  }

  _handlers() {
    return {
      iconFailed: FaviconTemplates.errorHandler(this._favicons, () => this.render()),
      open: (row) => { if (row.url) this._tabActions.navigate(row.url); },
      openFolder: (row, event) => { event.stopPropagation(); this._folderMenu.open(this._tree.findById(row.id), event.currentTarget); },
      openOverflow: (row, event) => {
        event.stopPropagation();
        this._folderMenu.open({ title: 'More bookmarks', children: this.overflowNodes }, event.currentTarget);
      },
      contextMenu: (row, event) => {
        event.preventDefault();
        this._contextMenu.open(this._tree.findById(row.id), event.clientX, event.clientY);
      },
      dragStart: (row, event) => this._dragDrop.start(row, event),
      dragEnd: (row) => this._dragDrop.end(row),
      dragOver: (row, event) => this._dragDrop.over(row, event),
      dragLeave: (row) => this._dragDrop.leave(row),
      drop: (row, event) => this._dragDrop.drop(row, event),
    };
  }

  _rows() {
    if (!this._tree.nodes.length) return [];
    const rows = this._tree.nodes.map((node) => this._row(node));
    rows.push({ key: BookmarksBar.OVERFLOW_KEY, type: 'overflow', hidden: true });
    return rows;
  }

  _row(node) {
    const folder = node.type === 'folder';
    return {
      key: node.id,
      id: node.id,
      type: folder ? 'folder' : 'bookmark',
      url: folder ? '' : (node.url || ''),
      label: folder ? (node.title || 'Folder') : (node.title || node.url || ''),
      ...this._favicons.rowIcon(node.url, node.title),
      hidden: false,
      dropTarget: false,
    };
  }
}
