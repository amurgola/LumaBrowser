import Wikilinks from './Wikilinks.js';

const MAX_DEPTH_CLASS = 8;

export default class NoteTree {
  static STATE = { treeRows: [] };

  constructor(view, options) {
    this._view = view;
    this._options = options;
    this._tree = [];
    this._openPath = '';
    this._folder = '';
    this._folded = new Set();
    this._names = new Set();
  }

  show(tree, openPath = this._openPath) {
    this._tree = tree;
    this._names = NoteTree._namesOf(tree);
    this.mark(openPath);
  }

  mark(path) {
    this._openPath = path;
    if (path) this._folder = NoteTree._folderOf(path);
    this._draw();
  }

  folder() {
    return this._folder;
  }

  has(key) {
    return this._names.has(key);
  }

  firstNote() {
    const walk = (nodes) => {
      for (const node of nodes) {
        const found = node.type === 'note' ? node.path : walk(node.children);
        if (found) return found;
      }
      return '';
    };
    return walk(this._tree);
  }

  hasNote(path) {
    return this._names.has(Wikilinks.key(path));
  }

  pick(row) {
    if (row.kind === 'note') { this._options.open(row.path); return; }
    if (this._folded.has(row.path)) this._folded.delete(row.path); else this._folded.add(row.path);
    this._folder = row.path;
    this._draw();
  }

  _draw() {
    this._view.set({ treeRows: this._rows(this._tree, 0) }).flush();
  }

  _rows(nodes, depth) {
    const rows = [];
    for (const node of nodes) {
      const folder = node.type === 'folder';
      const folded = folder && this._folded.has(node.path);
      const current = folder && node.path === this._folder && this._folder !== NoteTree._folderOf(this._openPath);
      const open = !folder && node.path === this._openPath;
      rows.push({
        path: node.path,
        name: folder ? node.name : node.title,
        kind: node.type,
        classes: [`nt-depth-${Math.min(depth, MAX_DEPTH_CLASS)}`, folder ? 'is-folder' : 'is-note', folded ? 'is-folded' : '',
          open ? 'is-active' : '', current ? 'is-current' : ''].filter(Boolean).join(' '),
      });
      if (folder && !folded) rows.push(...this._rows(node.children, depth + 1));
    }
    return rows;
  }

  static _namesOf(tree) {
    const names = new Set();
    const walk = (nodes) => {
      for (const node of nodes) {
        if (node.type === 'folder') { walk(node.children); continue; }
        names.add(Wikilinks.key(node.title));
        names.add(Wikilinks.key(node.path));
      }
    };
    walk(tree);
    return names;
  }

  static _folderOf(path) {
    const slash = path.lastIndexOf('/');
    return slash === -1 ? '' : path.slice(0, slash);
  }
}
