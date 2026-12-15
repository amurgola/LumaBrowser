const NoteNames = require('../vault/NoteNames');
const WikilinkParser = require('./WikilinkParser');

class VaultIndex {
  constructor() {
    this._notes = new Map();
    this._byTitle = new Map();
    this._byPath = new Map();
  }

  has(notePath) {
    return this._notes.has(notePath);
  }

  get(notePath) {
    return this._notes.get(notePath) || null;
  }

  paths() {
    return [...this._notes.keys()];
  }

  entries() {
    return [...this._notes.values()];
  }

  set(notePath, text, modifiedMs = 0) {
    this.remove(notePath);
    const title = NoteNames.titleOf(notePath);
    this._notes.set(notePath, { path: notePath, title, text, modifiedMs, links: WikilinkParser.links(text) });
    this._byPath.set(VaultIndex._key(notePath.slice(0, -NoteNames.EXTENSION.length)), notePath);
    const key = VaultIndex._key(title);
    if (!this._byTitle.has(key)) this._byTitle.set(key, new Set());
    this._byTitle.get(key).add(notePath);
  }

  remove(notePath) {
    const note = this._notes.get(notePath);
    if (!note) return;
    this._notes.delete(notePath);
    this._byPath.delete(VaultIndex._key(notePath.slice(0, -NoteNames.EXTENSION.length)));
    const titled = this._byTitle.get(VaultIndex._key(note.title));
    titled.delete(notePath);
    if (!titled.size) this._byTitle.delete(VaultIndex._key(note.title));
  }

  rename(fromPath, toPath, modifiedMs) {
    const note = this._notes.get(fromPath);
    this.remove(fromPath);
    this.set(toPath, note.text, modifiedMs == null ? note.modifiedMs : modifiedMs);
  }

  resolve(target) {
    const name = WikilinkParser.name(target).replace(/^\/+/, '');
    if (!name) return null;
    if (name.includes('/')) return this._byPath.get(VaultIndex._key(name)) || null;
    const titled = this._byTitle.get(VaultIndex._key(name));
    if (!titled) return null;
    return [...titled].sort((first, second) => first.split('/').length - second.split('/').length || first.localeCompare(second))[0];
  }

  backlinks(notePath) {
    const found = [];
    for (const note of this._notes.values()) {
      if (note.path === notePath) continue;
      for (const link of note.links) {
        if (this.resolve(link.target) === notePath) found.push({ path: note.path, title: note.title, line: link.line });
      }
    }
    return found.sort((first, second) => first.title.localeCompare(second.title, undefined, { sensitivity: 'base' }));
  }

  linkersOf(notePath) {
    return this.entries().filter((note) => note.links.some((link) => this.resolve(link.target) === notePath)).map((note) => note.path);
  }

  static _key(name) {
    return name.toLowerCase();
  }
}

module.exports = VaultIndex;
