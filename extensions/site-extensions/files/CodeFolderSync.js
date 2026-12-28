const fs = require('fs');

class CodeFolderSync {
  static SETTLE_MS = 200;

  constructor({ folders, service, watch = CodeFolderSync._fsWatch, settleMs = CodeFolderSync.SETTLE_MS }) {
    this._folders = folders;
    this._service = service;
    this._watch = watch;
    this._settleMs = settleMs;
    this._watchers = new Map();
    this._timers = new Map();
    this._inStep = new Map();
  }

  open(extension) {
    if (!this._folders.exists(extension.id)) this._create(extension);
    else if (!this._watchers.has(extension.id)) this.adopt(extension.id);
    this._startWatching(extension.id);
    return this._folders.folderOf(extension.id);
  }

  stored(id) {
    const extension = this._service.get(id);
    if (!extension) return this._drop(id);
    if (!this._folders.exists(id) || this._isInStep(extension)) return;
    this._folders.write(extension);
    this._remember(extension);
  }

  adopt(id) {
    const code = this._folders.read(id);
    if (!code) return;
    this._service.adoptCode(id, code);
    this._remember(this._service.get(id));
  }

  stop() {
    for (const timer of this._timers.values()) clearTimeout(timer);
    for (const watcher of this._watchers.values()) CodeFolderSync._close(watcher);
    this._timers.clear();
    this._watchers.clear();
    this._inStep.clear();
  }

  _create(extension) {
    this._folders.create(extension);
    this._remember(extension);
  }

  _remember(extension) {
    if (extension) this._inStep.set(extension.id, { css: extension.css, js: extension.js });
  }

  _isInStep(extension) {
    const known = this._inStep.get(extension.id);
    return !!known && known.css === extension.css && known.js === extension.js;
  }

  _startWatching(id) {
    if (this._watchers.has(id)) return;
    try {
      this._watchers.set(id, this._watch(this._folders.folderOf(id), () => this._changed(id)));
    } catch (_) {}
  }

  _changed(id) {
    clearTimeout(this._timers.get(id));
    this._timers.set(id, setTimeout(() => {
      this._timers.delete(id);
      this.adopt(id);
    }, this._settleMs));
  }

  _drop(id) {
    clearTimeout(this._timers.get(id));
    this._timers.delete(id);
    CodeFolderSync._close(this._watchers.get(id));
    this._watchers.delete(id);
    this._inStep.delete(id);
    this._folders.remove(id);
  }

  static _close(watcher) {
    try { if (watcher) watcher.close(); } catch (_) {}
  }

  static _fsWatch(folder, onChange) {
    const watcher = fs.watch(folder, () => onChange());
    watcher.on('error', () => CodeFolderSync._close(watcher));
    return watcher;
  }
}

module.exports = CodeFolderSync;
