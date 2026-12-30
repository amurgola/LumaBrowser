const fs = require('fs');
const path = require('path');
const FileEntry = require('./FileEntry');
const FileKinds = require('./FileKinds');
const FileNameQuery = require('./FileNameQuery');

class FileFinder {
  static DEFAULT_LIMIT = 200;
  static MAX_LIMIT = 1000;
  static BUDGET_MS = 6000;
  static MAX_SCANNED = 2000000;
  static BURST_MS = 8;
  static MAX_CANDIDATES = 5000;
  static HEAVY_FOLDERS = new Set(['node_modules', '__pycache__', '$recycle.bin', 'system volume information']);
  static SYSTEM_FOLDERS = new Set(['/proc', '/sys', '/dev', '/run', '/snap', '/tmp', '/var/tmp', '/lost+found']);

  constructor({ listing, files = fs, now = () => Date.now(), pause = () => new Promise((resolve) => setImmediate(resolve)) }) {
    this._listing = listing;
    this._files = files;
    this._now = now;
    this._pause = pause;
  }

  async find({ root, query, kind = null, hidden = false, limit = FileFinder.DEFAULT_LIMIT, budgetMs = FileFinder.BUDGET_MS, isCancelled = () => false }) {
    const asked = FileNameQuery.parse(query);
    if (!asked) return { matches: [], scanned: 0, complete: true };
    const started = this._now();
    const walk = { asked, kind, hidden, deadline: started + budgetMs, burstEnd: started + FileFinder.BURST_MS, isCancelled, candidates: [], scanned: 0, complete: true };
    await this._walk(root, walk);
    const best = FileFinder._best(walk.candidates, FileFinder._limit(limit));
    return { matches: await this._entries(best), scanned: walk.scanned, complete: walk.complete };
  }

  async _walk(root, walk) {
    let level = [root];
    for (let depth = 1; level.length; depth++) {
      const next = [];
      for (const dir of level) {
        if (await this._isOver(walk)) { walk.complete = false; return; }
        this._scanFolder(dir, depth, walk, next);
      }
      level = next;
    }
  }

  _scanFolder(dir, depth, walk, below) {
    for (const dirent of this._read(dir)) {
      walk.scanned += 1;
      if (!walk.hidden && FileEntry.isHidden(dirent.name)) continue;
      const filePath = path.join(dir, dirent.name);
      const folder = dirent.isDirectory();
      this._consider(filePath, dirent.name, folder, depth, walk);
      if (folder && FileFinder._enters(filePath, dirent.name, walk.hidden)) below.push(filePath);
    }
  }

  _consider(filePath, name, folder, depth, walk) {
    if (walk.candidates.length >= FileFinder.MAX_CANDIDATES) return;
    if (walk.kind && walk.kind !== (folder ? FileKinds.FOLDER : FileKinds.of(name))) return;
    const score = walk.asked.score(name);
    if (score > 0) walk.candidates.push({ path: filePath, name, score, depth });
  }

  async _isOver(walk) {
    if (this._now() >= walk.burstEnd) {
      await this._pause();
      walk.burstEnd = this._now() + FileFinder.BURST_MS;
    }
    return walk.isCancelled() || walk.scanned >= FileFinder.MAX_SCANNED || this._now() > walk.deadline;
  }

  _read(dir) {
    try { return this._files.readdirSync(dir, { withFileTypes: true }); } catch (_) { return []; }
  }

  async _entries(candidates) {
    const entries = await Promise.all(candidates.map((candidate) => this._listing.entry(candidate.path).catch(() => null)));
    return entries.filter(Boolean);
  }

  static _enters(filePath, name, hidden) {
    if (FileFinder.SYSTEM_FOLDERS.has(filePath)) return false;
    return hidden || !FileFinder.HEAVY_FOLDERS.has(name.toLowerCase());
  }

  static _best(candidates, limit) {
    return candidates
      .sort((a, b) => b.score - a.score || a.depth - b.depth || a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
      .slice(0, limit);
  }

  static _limit(limit) {
    const number = Math.round(Number(limit));
    return Number.isFinite(number) && number > 0 ? Math.min(number, FileFinder.MAX_LIMIT) : FileFinder.DEFAULT_LIMIT;
  }
}

module.exports = FileFinder;
