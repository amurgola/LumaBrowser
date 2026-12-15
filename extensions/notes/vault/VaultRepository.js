const fs = require('fs');
const path = require('path');
const ContainedPath = require('../../../core/shared/fs/ContainedPath');

class VaultRepository {
  static TRASH = '.trash';

  constructor(root) {
    this.root = path.resolve(root);
  }

  async list() {
    await this._makeRoot();
    const found = [];
    await this._walk('', found);
    return found;
  }

  async read(notePath) {
    return fs.promises.readFile(await this._resolve(notePath), 'utf8');
  }

  async write(notePath, text) {
    const file = await this._resolve(notePath);
    const temporary = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.tmp`);
    await fs.promises.writeFile(temporary, text, 'utf8');
    await fs.promises.rename(temporary, file);
    return (await fs.promises.stat(file)).mtimeMs;
  }

  async exists(entryPath) {
    try { await fs.promises.access(await this._resolve(entryPath)); return true; } catch (_) { return false; }
  }

  async makeFolder(folderPath) {
    await fs.promises.mkdir(await this._resolve(folderPath), { recursive: true });
  }

  async move(fromPath, toPath) {
    await fs.promises.rename(await this._resolve(fromPath), await this._resolve(toPath));
  }

  async trash(entryPath) {
    const source = await this._resolve(entryPath);
    const trash = path.join(this.root, VaultRepository.TRASH);
    await fs.promises.mkdir(trash, { recursive: true });
    const name = path.basename(source);
    let target = path.join(trash, name);
    for (let copy = 2; await this._present(target); copy += 1) target = path.join(trash, `${copy} ${name}`);
    await fs.promises.rename(source, target);
  }

  async _walk(folder, found) {
    const entries = await fs.promises.readdir(path.join(this.root, folder), { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const relative = folder ? `${folder}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        found.push({ path: relative, type: 'folder', modifiedMs: 0 });
        await this._walk(relative, found);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
        found.push({ path: relative, type: 'note', modifiedMs: (await fs.promises.stat(path.join(this.root, relative))).mtimeMs });
      }
    }
  }

  async _resolve(relative) {
    const absolute = ContainedPath.resolveWithin(this.root, relative, { label: 'vault' });
    await this._makeRoot();
    const realRoot = await fs.promises.realpath(this.root);
    const existing = await this._nearestExisting(absolute);
    const real = await fs.promises.realpath(existing);
    if (real !== realRoot && !ContainedPath.isWithin(realRoot, real)) throw new Error(`Path "${relative}" escapes the vault`);
    return absolute;
  }

  _makeRoot() {
    return fs.promises.mkdir(this.root, { recursive: true });
  }

  async _nearestExisting(absolute) {
    let current = absolute;
    while (!(await this._present(current))) current = path.dirname(current);
    return current;
  }

  async _present(absolute) {
    try { await fs.promises.lstat(absolute); return true; } catch (_) { return false; }
  }
}

module.exports = VaultRepository;
