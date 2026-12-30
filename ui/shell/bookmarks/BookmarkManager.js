import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiTemplates from '../../../core/llm-server/ui/js/templates/UiTemplates.js';
import FaviconTemplates from '../favicons/FaviconTemplates.js';
import BookmarkFileActions from './BookmarkFileActions.js';

export default class BookmarkManager {
  static ALL_CHOICES_UP_TO = 20;

  static RENAME_DELETE = '<button class="bd-icon-btn" res-onclick="res.rename">Rename</button>'
    + '<button class="bd-icon-btn" res-onclick="res.remove">Delete</button>';

  static BOOKMARK = `<div class="bd-tree-row">${FaviconTemplates.ICON}`
    + '<div class="bd-row-main" res-onclick="res.open"><span class="bd-row-title" res-prop="label"></span>'
    + '<span class="bd-row-url" res-prop="url"></span></div>'
    + '<div class="bd-tree-actions"><select title="Move to folder" res-prop="parentId" res-options="folderChoices" res-onpointerdown="res.offerFolders" res-onfocus="res.offerFolders" res-onchange="res.move"></select>'
    + '<label class="bd-startup-toggle"><input type="checkbox" res-prop="openOnStartup" res-onchange="res.startup">Startup</label>'
    + `${BookmarkManager.RENAME_DELETE}</div></div>`;

  static FOLDER = '<div class="bd-tree-folder"><div class="bd-tree-folder-head">'
    + `<span>${FaviconTemplates.FOLDER_SVG}</span><span class="bd-row-title" style="flex: 1" res-prop="label"></span>`
    + `<div class="bd-tree-actions">${BookmarkManager.RENAME_DELETE}</div></div>`
    + '<div class="bd-tree-children" res-prop="children" res-use="managerRow" res-use-by="type"></div></div>';

  static FOLDER_EMPTY = '<div class="bd-folder-menu-empty">(empty)</div>';

  constructor({ tree, favicons, nodeActions, tabActions, bounds }) {
    this._tree = tree;
    this._favicons = favicons;
    this._actions = nodeActions;
    this._tabActions = tabActions;
    this._bounds = bounds;
    this._files = new BookmarkFileActions({ tree });
    this._view = null;
    this._folderChoices = [];
  }

  install() {
    document.getElementById('bookmarkManagerCloseBtn')?.addEventListener('click', () => this.close());
    document.getElementById('bmAddFolderBtn')?.addEventListener('click', () => this._actions.addFolder());
    document.getElementById('bookmarkManagerModal')?.addEventListener('mousedown', (e) => {
      if (e.target.id === 'bookmarkManagerModal') this.close();
    });
  }

  isOpen() {
    return !!this._view && this._view.state.open;
  }

  open() {
    if (!this._ensureView()) return;
    this._view.set({ open: true, notices: [] });
    this.render();
    this._bounds.queue();
  }

  close() {
    if (this._view) this._view.set({ open: false }).flush();
    this._bounds.queue();
  }

  importFile() {
    return this._runFileAction(() => this._files.importFile());
  }

  exportFile() {
    return this._runFileAction(() => this._files.exportFile());
  }

  render() {
    if (!this._ensureView()) return;
    this._folderChoices = this._tree.folderChoices();
    this._view.set({ nodes: this._tree.nodes.map((node) => this._row(node)) });
    this._view.flush();
  }

  async _runFileAction(action) {
    if (!this.isOpen()) this.open();
    if (!this._view || this._view.state.fileBusy) return;
    this._view.set({ fileBusy: true, notices: [] });
    const notice = await action();
    this._view.set({ fileBusy: false, notices: notice ? [UiTemplates.notice(notice)] : [] });
  }

  _ensureView() {
    if (this._view) return true;
    const host = document.getElementById('bookmarkManagerModal');
    if (!host) return false;
    this._view = new ResonantView({
      templates: {
        managerRow: BookmarkManager.BOOKMARK,
        'managerRow:folder': BookmarkManager.FOLDER,
        'managerRow:empty': BookmarkManager.FOLDER_EMPTY,
        managerEmpty: '<div class="bd-empty">No bookmarks yet.</div>',
      },
      state: { open: false, nodes: [], fileBusy: false, notices: [] },
      handlers: this._handlers(),
    }).mount(host);
    return true;
  }

  _handlers() {
    return {
      importFile: () => this.importFile(),
      exportFile: () => this.exportFile(),
      dismissNotice: () => this._view.set({ notices: [] }),
      iconFailed: FaviconTemplates.errorHandler(this._favicons, () => this.render()),
      open: (row) => { if (row.url) { this._tabActions.navigate(row.url); this.close(); } },
      offerFolders: (row) => {
        if (row.folderChoices.length === this._folderChoices.length) return;
        row.folderChoices = this._folderChoices;
        this._view.flush();
      },
      move: async (row) => {
        await window.bookmarksAPI.move(row.id, row.parentId || null);
        this._tree.reload();
      },
      startup: async (row) => { await window.bookmarksAPI.update(row.id, { openOnStartup: row.openOnStartup }); },
      rename: (row) => this._actions.rename(this._tree.findById(row.id)),
      remove: (row) => this._actions.remove(this._tree.findById(row.id)),
    };
  }

  _row(node) {
    if (node.type === 'folder') {
      const children = node.children || [];
      return {
        key: node.id,
        id: node.id,
        type: 'folder',
        label: node.title || 'Folder',
        children: children.length ? children.map((child) => this._row(child)) : [{ key: `${node.id}:empty`, type: 'empty' }],
      };
    }
    return {
      key: node.id,
      id: node.id,
      type: 'bookmark',
      label: node.title || node.url,
      url: node.url || '',
      parentId: node.parentId || '',
      folderChoices: this._choicesFor(node.parentId || ''),
      openOnStartup: !!node.openOnStartup,
      ...this._favicons.rowIcon(node.url, node.title),
    };
  }

  _choicesFor(folderId) {
    if (this._folderChoices.length <= BookmarkManager.ALL_CHOICES_UP_TO) return this._folderChoices;
    return this._folderChoices.filter((choice) => choice.value === folderId);
  }
}
