const fs = require('fs');

class ProcessFacts {
  static MAX_ANCESTRY = 32;

  constructor({ readFile = (path) => fs.readFileSync(path, 'utf8'), platform = process.platform, currentUid = ProcessFacts._uid() } = {}) {
    this._readFile = readFile;
    this._platform = platform;
    this._currentUid = currentUid;
  }

  ownerIsCurrentUser(pid) {
    const uid = this._realUid(pid);
    return uid == null || this._currentUid == null ? null : uid === this._currentUid;
  }

  isDescendantOf(pid, ancestorPid) {
    let current = pid;
    for (let step = 0; step < ProcessFacts.MAX_ANCESTRY; step += 1) {
      const parent = this._parentOf(current);
      if (parent == null || parent <= 1) return false;
      if (parent === ancestorPid) return true;
      current = parent;
    }
    return false;
  }

  _realUid(pid) {
    const status = this._procFile(pid, 'status');
    const match = status && status.match(/^Uid:\s+(\d+)/m);
    return match ? Number(match[1]) : null;
  }

  _parentOf(pid) {
    const stat = this._procFile(pid, 'stat');
    if (!stat) return null;
    const fields = stat.slice(stat.lastIndexOf(')') + 1).trim().split(/\s+/);
    const parent = Number(fields[1]);
    return Number.isInteger(parent) ? parent : null;
  }

  _procFile(pid, name) {
    if (this._platform !== 'linux' || !Number.isInteger(pid)) return null;
    try {
      return this._readFile(`/proc/${pid}/${name}`);
    } catch (_) {
      return null;
    }
  }

  static _uid() {
    return typeof process.getuid === 'function' ? process.getuid() : null;
  }
}

module.exports = ProcessFacts;
