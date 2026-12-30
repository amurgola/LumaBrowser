const fsp = require('fs').promises;
const path = require('path');

class FileOperations {
  static EMPTY_NAME = 'Type a name.';
  static BAD_NAME = 'A name cannot contain \\ / : * ? " < > |';
  static RESERVED_NAME = 'This name is not allowed.';
  static NAME_TAKEN = (name) => `"${name}" already exists here.`;
  static FORBIDDEN = /[\\/:*?"<>|\u0000-\u001f]/;

  constructor({ fs = fsp, trash = (filePath) => FileOperations._electronTrash(filePath) } = {}) {
    this._fs = fs;
    this._trash = trash;
  }

  static nameProblem(name) {
    const text = String(name == null ? '' : name).trim();
    if (!text) return FileOperations.EMPTY_NAME;
    if (FileOperations.FORBIDDEN.test(text)) return FileOperations.BAD_NAME;
    return text === '.' || text === '..' || text.endsWith('.') ? FileOperations.RESERVED_NAME : null;
  }

  async createFolder(parent, name) {
    const target = await this._freeTarget(parent, name);
    await this._fs.mkdir(target);
    return target;
  }

  async rename(filePath, name) {
    if (path.basename(filePath) === String(name || '').trim()) return filePath;
    const target = await this._freeTarget(path.dirname(filePath), name);
    await this._fs.rename(filePath, target);
    return target;
  }

  async trash(filePath) {
    await this._trash(filePath);
  }

  async _freeTarget(parent, name) {
    const problem = FileOperations.nameProblem(name);
    if (problem) throw new Error(problem);
    const clean = String(name).trim();
    const target = path.join(parent, clean);
    if (await this._exists(target)) throw new Error(FileOperations.NAME_TAKEN(clean));
    return target;
  }

  async _exists(filePath) {
    try { await this._fs.lstat(filePath); return true; } catch (_) { return false; }
  }

  static _electronTrash(filePath) {
    return require('electron').shell.trashItem(filePath);
  }
}

module.exports = FileOperations;
