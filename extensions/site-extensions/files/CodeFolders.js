const fs = require('fs');
const os = require('os');
const path = require('path');

class CodeFolders {
  static ROOT_NAME = 'site-extensions';
  static CSS_FILE = 'style.css';
  static JS_FILE = 'script.js';

  static defaultRoot() {
    try {
      const { app } = require('electron');
      if (app && typeof app.getPath === 'function') return path.join(app.getPath('userData'), CodeFolders.ROOT_NAME);
    } catch (_) {}
    return path.join(os.tmpdir(), 'lumabrowser', CodeFolders.ROOT_NAME);
  }

  constructor(rootDir = CodeFolders.defaultRoot()) {
    this._rootDir = rootDir;
  }

  folderOf(id) {
    const name = String(id == null ? '' : id).replace(/[^A-Za-z0-9_-]/g, '');
    if (!name) throw new Error('unusable site extension id');
    return path.join(this._rootDir, name);
  }

  exists(id) {
    try {
      return fs.statSync(this.folderOf(id)).isDirectory();
    } catch (_) {
      return false;
    }
  }

  create(extension) {
    fs.mkdirSync(this.folderOf(extension.id), { recursive: true });
    this.write(extension);
  }

  write(extension) {
    const wroteCss = this._writeIfDifferent(extension.id, CodeFolders.CSS_FILE, extension.css);
    const wroteJs = this._writeIfDifferent(extension.id, CodeFolders.JS_FILE, extension.js);
    return wroteCss || wroteJs;
  }

  read(id) {
    if (!this.exists(id)) return null;
    return { css: this._readFile(id, CodeFolders.CSS_FILE), js: this._readFile(id, CodeFolders.JS_FILE) };
  }

  remove(id) {
    fs.rmSync(this.folderOf(id), { recursive: true, force: true });
  }

  _writeIfDifferent(id, fileName, code) {
    const wanted = String(code || '').trim();
    const file = path.join(this.folderOf(id), fileName);
    const held = this._readFile(id, fileName);
    if (held.trim() === wanted && fs.existsSync(file)) return false;
    fs.writeFileSync(file, wanted ? `${wanted}\n` : '', 'utf8');
    return true;
  }

  _readFile(id, fileName) {
    try {
      return fs.readFileSync(path.join(this.folderOf(id), fileName), 'utf8');
    } catch (_) {
      return '';
    }
  }
}

module.exports = CodeFolders;
