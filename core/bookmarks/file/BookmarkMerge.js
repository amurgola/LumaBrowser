const BookmarkService = require('../BookmarkService');

class BookmarkMerge {
  static IMPORTED_TITLE = 'Imported';

  static OTHER_TITLE = 'Other bookmarks';

  static REFUSED_SCHEME = /^(javascript|data|place|about|chrome|chrome-extension|edge|brave|opera|vivaldi|moz-extension):/i;

  static plan(fileNodes, existing) {
    return new BookmarkMerge(existing).execute(fileNodes);
  }

  constructor(existing) {
    this._bar = { id: null, children: existing };
    this._contents = new Map();
    this._result = { additions: [], bookmarks: 0, folders: 0, duplicates: 0, refused: 0 };
  }

  execute(fileNodes) {
    const nodes = BookmarkMerge._barLayout(fileNodes);
    if (this._bar.children.length) this._addToImported(nodes);
    else this._addTo(this._bar, nodes, []);
    return this._result;
  }

  static _barLayout(fileNodes) {
    const isToolbar = (node) => node.type === 'folder' && node.toolbar;
    const toolbar = fileNodes.filter(isToolbar).flatMap((folder) => folder.children);
    const others = fileNodes.filter((node) => !isToolbar(node)).flatMap((node) => (node.unfiled ? node.children : [node]));
    return others.length ? [...toolbar, { type: 'folder', title: BookmarkMerge.OTHER_TITLE, children: others }] : toolbar;
  }

  _addToImported(nodes) {
    const imported = this._foldersNamed(BookmarkMerge.IMPORTED_TITLE, [this._bar]);
    if (imported.length) { this._addTo(imported[0], nodes, [...imported, this._bar]); return; }
    const children = this._newNodes(nodes, null, [this._bar]);
    if (children.length) this._append(this._bar, [this._newFolder({ title: BookmarkMerge.IMPORTED_TITLE }, children)]);
  }

  _addTo(target, nodes, samePlaces) {
    this._append(target, this._newNodes(nodes, target, samePlaces));
  }

  _append(target, nodes) {
    if (nodes.length) this._result.additions.push({ parentId: target.id, nodes });
  }

  _newNodes(nodes, target, samePlaces) {
    const created = [];
    for (const node of nodes) {
      const addition = node.type === 'folder' ? this._folder(node, target, samePlaces) : this._bookmark(node, samePlaces);
      if (addition) created.push(addition);
    }
    return created;
  }

  _bookmark(node, samePlaces) {
    if (!node.url || BookmarkMerge.REFUSED_SCHEME.test(node.url)) { this._result.refused += 1; return null; }
    if (samePlaces.some((folder) => this._contentsOf(folder).urls.has(node.url))) { this._result.duplicates += 1; return null; }
    this._result.bookmarks += 1;
    return { type: 'bookmark', title: node.title, url: node.url, createdAt: node.createdAt };
  }

  _folder(node, target, samePlaces) {
    const title = node.title || BookmarkService.DEFAULT_FOLDER_TITLE;
    const samePlaced = this._foldersNamed(title, samePlaces);
    const inTarget = target && this._foldersNamed(title, [target])[0];
    if (inTarget) { this._addTo(inTarget, node.children, samePlaced); return null; }
    const children = this._newNodes(node.children, null, samePlaced);
    return samePlaced.length && !children.length ? null : this._newFolder(node, children);
  }

  _newFolder({ title, createdAt = null }, children) {
    this._result.folders += 1;
    return { type: 'folder', title, createdAt, children };
  }

  _foldersNamed(title, parents) {
    return parents.flatMap((parent) => this._contentsOf(parent).folders.get(title) || []);
  }

  _contentsOf(folder) {
    if (!this._contents.has(folder.id)) this._contents.set(folder.id, BookmarkMerge._index(folder.children || []));
    return this._contents.get(folder.id);
  }

  static _index(children) {
    const urls = new Set();
    const folders = new Map();
    for (const child of children) {
      if (child.type !== 'folder') urls.add(child.url);
      else folders.set(child.title, [...(folders.get(child.title) || []), child]);
    }
    return { urls, folders };
  }
}

module.exports = BookmarkMerge;
