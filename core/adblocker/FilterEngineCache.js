const fs = require('fs');
const { createHash } = require('crypto');

class FilterEngineCache {
  static MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
  static SEAL_BYTES = 32;

  constructor(listsPath, { now = Date.now } = {}) {
    this._listsPath = listsPath;
    this._finishedPath = listsPath.replace(/\.bin$/, '-with-rules.bin');
    this._now = now;
  }

  libraryCaching() {
    return { path: this._listsPath, read: (file) => fs.promises.readFile(file), write: (file, bytes) => FilterEngineCache._replace(file, bytes) };
  }

  async listsAreOld() {
    const lists = await this._listsStat();
    return !!lists && this._now() - lists.mtimeMs > FilterEngineCache.MAX_AGE_MS;
  }

  async listsSize() {
    const lists = await this._listsStat();
    return lists ? lists.size : 0;
  }

  writeLists(bytes) {
    return FilterEngineCache._replace(this._listsPath, bytes);
  }

  async readFinished(rules) {
    try {
      const file = await fs.promises.readFile(this._finishedPath);
      const engine = file.subarray(FilterEngineCache.SEAL_BYTES);
      if (!file.subarray(0, FilterEngineCache.SEAL_BYTES).equals(await this._seal(rules, engine))) return null;
      return new Uint8Array(engine);
    } catch (_) {
      return null;
    }
  }

  async writeFinished(rules, bytes) {
    await FilterEngineCache._replace(this._finishedPath, Buffer.concat([await this._seal(rules, bytes), bytes]));
  }

  async _seal(rules, bytes) {
    const { mtimeMs, size } = await fs.promises.stat(this._listsPath);
    return createHash('sha256').update(JSON.stringify([mtimeMs, size, rules])).update(bytes).digest();
  }

  async _listsStat() {
    try { return await fs.promises.stat(this._listsPath); } catch (_) { return null; }
  }

  static async _replace(file, bytes) {
    const partial = `${file}.partial`;
    await fs.promises.writeFile(partial, bytes);
    await fs.promises.rename(partial, file);
  }
}

module.exports = FilterEngineCache;
