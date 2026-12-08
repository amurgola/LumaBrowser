const yauzl = require('yauzl');

class ZipSizeGuard {
  static check(buffer, maxBytes) {
    return new Promise((resolve) => {
      yauzl.fromBuffer(buffer, { lazyEntries: true }, (err, zipfile) => {
        if (err) return resolve({ ok: false, problem: 'corrupt', detail: err.message });
        return new ZipSizeGuard(zipfile, maxBytes, resolve).start();
      });
    });
  }

  constructor(zipfile, maxBytes, resolve) {
    this._zip = zipfile;
    this._maxBytes = maxBytes;
    this._resolve = resolve;
    this._total = 0;
    this._settled = false;
  }

  start() {
    this._zip.on('entry', (entry) => this._onEntry(entry));
    this._zip.on('end', () => this._settle({ ok: true, bytes: this._total }));
    this._zip.on('error', (err) => this._settle({ ok: false, problem: 'corrupt', detail: err.message }));
    this._zip.readEntry();
  }

  _onEntry(entry) {
    if (this._total + entry.uncompressedSize > this._maxBytes) return this._tooLarge();
    return this._zip.openReadStream(entry, (err, stream) => {
      if (err) return this._settle({ ok: false, problem: 'corrupt', detail: err.message });
      return this._count(stream);
    });
  }

  _count(stream) {
    stream.on('data', (chunk) => {
      this._total += chunk.length;
      if (this._total > this._maxBytes) {
        stream.destroy();
        this._tooLarge();
      }
    });
    stream.on('error', (err) => this._settle({ ok: false, problem: 'corrupt', detail: err.message }));
    stream.on('end', () => { if (!this._settled) this._zip.readEntry(); });
  }

  _tooLarge() {
    this._settle({ ok: false, problem: 'too-large', detail: `unpacks to more than ${Math.round(this._maxBytes / (1024 * 1024))} MB` });
  }

  _settle(result) {
    if (this._settled) return;
    this._settled = true;
    try { this._zip.close(); } catch (_) {}
    this._resolve(result);
  }
}

module.exports = ZipSizeGuard;
