const fs = require('fs');

class FolderWatch {
  static SETTLE_MS = 250;

  constructor({ watch = fs.watch, settleMs = FolderWatch.SETTLE_MS, timers = { setTimeout, clearTimeout } } = {}) {
    this._watch = watch;
    this._settleMs = settleMs;
    this._timers = timers;
    this._watched = new Map();
  }

  start(key, dir, onChange) {
    const current = this._watched.get(key);
    if (current && current.dir === dir) return;
    this.stop(key);
    const entry = { dir, watcher: null, timer: null };
    try {
      entry.watcher = this._watch(dir, { persistent: false }, () => this._changed(entry, onChange));
      entry.watcher.on('error', () => this.stop(key));
    } catch (_) {
      return;
    }
    this._watched.set(key, entry);
  }

  stop(key) {
    const entry = this._watched.get(key);
    if (!entry) return;
    this._watched.delete(key);
    this._timers.clearTimeout(entry.timer);
    try { entry.watcher.close(); } catch (_) {}
  }

  _changed(entry, onChange) {
    this._timers.clearTimeout(entry.timer);
    entry.timer = this._timers.setTimeout(() => onChange(entry.dir), this._settleMs);
  }
}

module.exports = FolderWatch;
