const os = require('os');
const path = require('path');
const { fileURLToPath } = require('url');

class FilePathInput {
  constructor({ home = os.homedir(), pathApi = path } = {}) {
    this._home = home;
    this._path = pathApi;
  }

  resolve(text, base = null) {
    const written = FilePathInput._unquoted(String(text == null ? '' : text).trim());
    if (!written) return null;
    if (/^file:/i.test(written)) return this._fromUrl(written);
    if (written === '~') return this._home;
    if (/^~[\\/]/.test(written)) return this._tidy(this._path.join(this._home, written.slice(2)));
    if (/^[a-z]:$/i.test(written)) return this._tidy(`${written}${this._path.sep}`);
    return this._tidy(this._path.resolve(base || this._home, written));
  }

  parentOf(filePath) {
    const parent = this._path.dirname(filePath);
    return parent === filePath ? null : parent;
  }

  _fromUrl(url) {
    try { return this._tidy(fileURLToPath(url)); } catch (_) { return null; }
  }

  _tidy(filePath) {
    const normal = this._path.normalize(filePath);
    const root = this._path.parse(normal).root;
    return normal.length > root.length ? normal.replace(/[\\/]+$/, '') : normal;
  }

  static _unquoted(text) {
    const quoted = /^(["'])(.*)\1$/.exec(text);
    return quoted ? quoted[2].trim() : text;
  }
}

module.exports = FilePathInput;
