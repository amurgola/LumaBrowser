const fs = require('fs');
const path = require('path');

class RuntimeLedger {
  static shared = new RuntimeLedger();
  static FILE_SUFFIX = '.json';
  static FILE_MODE = 0o600;

  constructor({ fsOps = fs, pid = process.pid } = {}) {
    this._fs = fsOps;
    this._pid = pid;
    this._dir = null;
    this._appVersion = null;
    this._written = new Set();
  }

  configure({ dir, appVersion = null } = {}) {
    this._dir = dir || null;
    this._appVersion = appVersion;
  }

  get appVersion() {
    return this._appVersion;
  }

  write(key, record) {
    if (!this._dir) return false;
    try {
      const body = JSON.stringify({ ...record, key, appPid: this._pid, appVersion: this._appVersion });
      this._fs.mkdirSync(this._dir, { recursive: true });
      const file = this._ownFile(key);
      this._fs.writeFileSync(`${file}.tmp`, body, { mode: RuntimeLedger.FILE_MODE });
      this._fs.renameSync(`${file}.tmp`, file);
      this._written.add(key);
      return true;
    } catch (_) {
      return false;
    }
  }

  remove(key) {
    if (!this._dir || !this._written.has(key)) return;
    this._written.delete(key);
    this.discard(this._ownFile(key));
  }

  leftBy(key) {
    if (!this._dir) return [];
    const left = [];
    for (const file of this._filesFor(key)) {
      if (this._written.has(key) && file === this._ownFile(key)) continue;
      const record = this._read(file);
      if (record) left.push({ file, record });
      else this.discard(file);
    }
    return left;
  }

  discard(file) {
    if (this._isOwnRecord(file)) return;
    try { this._fs.unlinkSync(file); } catch (_) {}
  }

  _isOwnRecord(file) {
    return [...this._written].some((key) => this._ownFile(key) === file);
  }

  _filesFor(key) {
    const prefix = `${RuntimeLedger._fileStem(key)}.`;
    let names;
    try { names = this._fs.readdirSync(this._dir); } catch (_) { return []; }
    return names
      .filter((name) => name.startsWith(prefix) && name.endsWith(RuntimeLedger.FILE_SUFFIX))
      .map((name) => path.join(this._dir, name));
  }

  _read(file) {
    try {
      const record = JSON.parse(String(this._fs.readFileSync(file, 'utf8')));
      return record && typeof record === 'object' ? record : null;
    } catch (_) {
      return null;
    }
  }

  _ownFile(key) {
    return path.join(this._dir, `${RuntimeLedger._fileStem(key)}.${this._pid}${RuntimeLedger.FILE_SUFFIX}`);
  }

  static _fileStem(key) {
    return encodeURIComponent(String(key)).replace(/\./g, '%2E');
  }
}

module.exports = RuntimeLedger;
