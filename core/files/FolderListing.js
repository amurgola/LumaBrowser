const fsp = require('fs').promises;
const path = require('path');
const FileEntry = require('./FileEntry');

class FolderListing {
  static MAX_ENTRIES = 5000;
  static STAT_BATCH = 64;

  constructor({ fs = fsp, maxEntries = FolderListing.MAX_ENTRIES } = {}) {
    this._fs = fs;
    this._maxEntries = maxEntries;
  }

  async list(dir) {
    const names = await this._fs.readdir(dir, { withFileTypes: true });
    const kept = names.slice(0, this._maxEntries);
    const entries = await this._describeAll(dir, kept);
    return { entries: entries.sort(FileEntry.compare), total: names.length, truncated: names.length > kept.length };
  }

  async entry(filePath) {
    const own = await this._fs.lstat(filePath);
    const link = own.isSymbolicLink();
    return FileEntry.from(filePath, link ? await this._target(filePath) : own, { link });
  }

  async _describeAll(dir, dirents) {
    const entries = [];
    for (let start = 0; start < dirents.length; start += FolderListing.STAT_BATCH) {
      const batch = dirents.slice(start, start + FolderListing.STAT_BATCH);
      entries.push(...await Promise.all(batch.map((dirent) => this._describe(dir, dirent))));
    }
    return entries;
  }

  async _describe(dir, dirent) {
    const filePath = path.join(dir, dirent.name);
    return FileEntry.from(filePath, await this._target(filePath), { link: dirent.isSymbolicLink() });
  }

  async _target(filePath) {
    try { return await this._fs.stat(filePath); } catch (_) { return null; }
  }
}

module.exports = FolderListing;
