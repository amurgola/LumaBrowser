const fs = require('fs');
const path = require('path');
const TrellisModels = require('./TrellisModels');

class TrellisModelStore {
  constructor({ modelsDir, files = TrellisModels.FILES, fsOps = fs }) {
    this._dir = modelsDir;
    this._files = files;
    this._fs = fsOps;
  }

  get dir() {
    return this._dir;
  }

  pathOf(file) {
    return path.join(this._dir, file);
  }

  missing() {
    return this._files.filter((entry) => this._sizeOf(entry.file) !== entry.bytes);
  }

  isComplete() {
    return this.missing().length === 0;
  }

  summary() {
    const missing = new Set(this.missing().map((entry) => entry.file));
    const present = this._files.filter((entry) => !missing.has(entry.file));
    return {
      complete: missing.size === 0,
      started: this._files.some((entry) => this._leftoversOf(entry.file).length > 0),
      presentBytes: present.reduce((sum, entry) => sum + entry.bytes, 0),
      totalBytes: this._files.reduce((sum, entry) => sum + entry.bytes, 0),
    };
  }

  removeAll() {
    let removed = 0;
    for (const entry of this._files) {
      for (const name of this._leftoversOf(entry.file)) {
        this._fs.rmSync(path.join(this._dir, name), { force: true });
        removed += 1;
      }
    }
    return removed;
  }

  _leftoversOf(file) {
    try {
      return this._fs.readdirSync(this._dir).filter((name) => name === file || name.startsWith(`${file}.`));
    } catch (_) {
      return [];
    }
  }

  _sizeOf(file) {
    try { return this._fs.statSync(this.pathOf(file)).size; } catch (_) { return -1; }
  }
}

module.exports = TrellisModelStore;
