const NoteNames = require('./NoteNames');
const VaultIndex = require('../links/VaultIndex');
const WikilinkParser = require('../links/WikilinkParser');
const NoteSearch = require('../search/NoteSearch');

class NoteService {
  static UNTITLED = 'Untitled';

  constructor({ repository, index = new VaultIndex() }) {
    this._repository = repository;
    this._index = index;
    this._queue = Promise.resolve();
  }

  vault() {
    return { folder: this._repository.root };
  }

  tree() {
    return this._serial(async () => NoteService._nest(await this._sync()));
  }

  read(notePath) {
    return this._serial(async () => {
      const path = NoteNames.notePath(notePath);
      return { path, title: NoteNames.titleOf(path), text: await this._readExisting(path) };
    });
  }

  save(notePath, text) {
    return this._serial(async () => {
      const path = NoteNames.notePath(notePath);
      const content = String(text == null ? '' : text);
      if (await this._readExisting(path) === content) return { path, saved: false };
      this._index.set(path, content, await this._repository.write(path, content));
      return { path, saved: true };
    });
  }

  create({ folder = '', title = NoteService.UNTITLED, text = '' } = {}) {
    return this._serial(async () => {
      const folderPath = NoteNames.path(folder);
      const name = NoteNames.title(title || NoteService.UNTITLED);
      await this._sync();
      return this._create(folderPath, name, String(text || ''));
    });
  }

  createFolder({ parent = '', name } = {}) {
    return this._serial(async () => {
      const folderName = NoteNames.title(name, 'folder');
      const path = NoteNames.join(NoteNames.path(parent), folderName);
      await this._needFolder(NoteNames.folderOf(path));
      if (await this._repository.exists(path)) throw new Error(`There is already something named "${folderName}" there.`);
      await this._repository.makeFolder(path);
      return { path };
    });
  }

  rename(notePath, title) {
    return this._serial(async () => {
      const from = NoteNames.notePath(notePath);
      const name = NoteNames.title(title);
      await this._sync();
      await this._readExisting(from);
      const to = NoteNames.join(NoteNames.folderOf(from), `${name}${NoteNames.EXTENSION}`);
      if (to === from) return { path: from, title: name, updated: [] };
      if (to.toLowerCase() !== from.toLowerCase() && await this._repository.exists(to)) throw new Error(`A note named "${name}" is already in that folder.`);
      const rewrites = this._linkRewrites(from, to);
      await this._repository.move(from, to);
      this._index.rename(from, to);
      return { path: to, title: name, updated: await this._writeRewrites(rewrites, from, to) };
    });
  }

  remove(notePath) {
    return this._serial(async () => {
      const path = NoteNames.notePath(notePath);
      await this._readExisting(path);
      await this._repository.trash(path);
      this._index.remove(path);
      return { removed: true };
    });
  }

  search(query, options = {}) {
    return this._serial(async () => {
      await this._sync();
      return NoteSearch.find(this._index.entries(), query, options);
    });
  }

  backlinks(notePath) {
    return this._serial(async () => {
      const path = NoteNames.notePath(notePath);
      await this._sync();
      return this._index.backlinks(path);
    });
  }

  openLink(target) {
    return this._serial(async () => {
      await this._sync();
      const found = this._index.resolve(target);
      if (found) return { path: found, title: NoteNames.titleOf(found), created: false };
      const name = NoteNames.path(WikilinkParser.name(target));
      const folder = NoteNames.folderOf(name);
      for (const segment of folder ? folder.split('/') : []) NoteNames.title(segment, 'folder');
      if (folder) await this._repository.makeFolder(folder);
      const made = await this._create(folder, NoteNames.title(name.slice(name.lastIndexOf('/') + 1)), '');
      return { ...made, created: true };
    });
  }

  async _create(folder, title, text) {
    await this._needFolder(folder);
    let name = title;
    for (let copy = 2; await this._taken(folder, name); copy += 1) name = `${title} ${copy}`;
    const path = NoteNames.join(folder, `${name}${NoteNames.EXTENSION}`);
    this._index.set(path, text, await this._repository.write(path, text));
    return { path, title: name };
  }

  async _taken(folder, name) {
    const path = NoteNames.join(folder, `${name}${NoteNames.EXTENSION}`);
    if (await this._repository.exists(path)) return true;
    return this._index.paths().some((existing) => existing.toLowerCase() === path.toLowerCase());
  }

  async _needFolder(folder) {
    if (folder && !(await this._repository.exists(folder))) throw new Error(`There is no folder "${folder}" in the vault.`);
  }

  async _readExisting(path) {
    try {
      return await this._repository.read(path);
    } catch (error) {
      if (error.code === 'ENOENT') throw new Error(`There is no note "${path}" in the vault.`);
      throw error;
    }
  }

  _linkRewrites(from, to) {
    const title = NoteNames.titleOf(to);
    const pathName = to.slice(0, -NoteNames.EXTENSION.length);
    const rename = (name) => {
      if (this._index.resolve(name) !== from) return null;
      return name.replace(/^\/+/, '').includes('/') ? pathName : title;
    };
    return this._index.linkersOf(from).map((path) => ({ path, text: WikilinkParser.retarget(this._index.get(path).text, rename) }));
  }

  async _writeRewrites(rewrites, from, to) {
    const updated = [];
    for (const rewrite of rewrites) {
      const path = rewrite.path === from ? to : rewrite.path;
      if (rewrite.text === this._index.get(path).text) continue;
      this._index.set(path, rewrite.text, await this._repository.write(path, rewrite.text));
      updated.push(path);
    }
    return updated;
  }

  async _sync() {
    const listing = await this._repository.list();
    const present = new Set();
    for (const entry of listing) {
      if (entry.type !== 'note') continue;
      present.add(entry.path);
      const known = this._index.get(entry.path);
      if (!known || known.modifiedMs !== entry.modifiedMs) this._index.set(entry.path, await this._repository.read(entry.path), entry.modifiedMs);
    }
    for (const path of this._index.paths()) if (!present.has(path)) this._index.remove(path);
    return listing;
  }

  _serial(work) {
    const run = this._queue.then(work, work);
    this._queue = run.catch(() => {});
    return run;
  }

  static _nest(listing) {
    const top = [];
    const folders = new Map([['', top]]);
    for (const entry of [...listing].sort((first, second) => first.path.split('/').length - second.path.split('/').length)) {
      const siblings = folders.get(NoteNames.folderOf(entry.path));
      if (!siblings) continue;
      if (entry.type === 'folder') {
        const node = { type: 'folder', path: entry.path, name: entry.path.slice(entry.path.lastIndexOf('/') + 1), children: [] };
        folders.set(entry.path, node.children);
        siblings.push(node);
      } else {
        siblings.push({ type: 'note', path: entry.path, title: NoteNames.titleOf(entry.path) });
      }
    }
    for (const siblings of folders.values()) siblings.sort(NoteService._byKindAndName);
    return top;
  }

  static _byKindAndName(first, second) {
    if (first.type !== second.type) return first.type === 'folder' ? -1 : 1;
    return (first.name || first.title).localeCompare(second.name || second.title, undefined, { sensitivity: 'base', numeric: true });
  }
}

module.exports = NoteService;
