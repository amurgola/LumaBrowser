export default class BookmarkFolderMenu {
  static WIDTH = 260;

  constructor({ popupMenu, favicons, tabActions }) {
    this._menu = popupMenu;
    this._favicons = favicons;
    this._tabActions = tabActions;
    this._anchor = null;
  }

  open(folder, anchorEl) {
    const children = folder.children || [];
    this._anchor = anchorEl;
    const r = anchorEl.getBoundingClientRect();
    this._menu.openFolder(children, this.surface(children), {
      x: r.left,
      y: r.bottom + 4,
      width: BookmarkFolderMenu.WIDTH,
      estHeight: Math.max(40, (children.length || 1) * 34 + 12),
    });
  }

  surface(children) {
    const rows = children.map((child, index) => {
      const folder = child.type === 'folder';
      const label = folder ? (child.title || 'Folder') : (child.title || child.url || '');
      return {
        key: child.id != null ? String(child.id) : `row-${index}`,
        action: 'open',
        index,
        label,
        title: folder ? label : (child.url || ''),
        active: false,
        folder,
        ...(folder ? { iconSrc: '', letter: '' } : this._favicons.rowIcon(child.url, child.title)),
      };
    });
    return { kind: 'folder', key: 'folder', rows };
  }

  pick(index, host) {
    const child = this._menu.folderChild(index);
    host.hide();
    if (child && child.type === 'folder') {
      this.open(child, this._anchor.isConnected ? this._anchor : document.getElementById('bookmarksBarItems'));
    } else if (child && child.url) {
      this._tabActions.navigate(child.url);
    }
  }
}
