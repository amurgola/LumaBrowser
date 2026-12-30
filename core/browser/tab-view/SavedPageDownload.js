const EventEmitter = require('events');
const fs = require('fs');
const path = require('path');

class SavedPageDownload extends EventEmitter {
  static MIME_TYPES = { MHTML: 'multipart/related' };
  static HTML_TYPE = 'text/html';

  constructor({ url, savePath, format }) {
    super();
    this._url = url;
    this._savePath = savePath;
    this._format = format;
    this._bytes = 0;
  }

  getFilename() { return path.basename(this._savePath); }

  getURL() { return this._url; }

  getMimeType() { return SavedPageDownload.MIME_TYPES[this._format] || SavedPageDownload.HTML_TYPE; }

  getSavePath() { return this._savePath; }

  getTotalBytes() { return this._bytes; }

  getReceivedBytes() { return this._bytes; }

  isPaused() { return false; }

  pause() { SavedPageDownload._refuse(); }

  resume() { SavedPageDownload._refuse(); }

  cancel() { SavedPageDownload._refuse(); }

  finish(saved) {
    if (saved) this._bytes = this._sizeOnDisk();
    this.emit('done', {}, saved ? 'completed' : 'interrupted');
  }

  _sizeOnDisk() {
    try { return fs.statSync(this._savePath).size; } catch (_) { return 0; }
  }

  static _refuse() {
    throw new Error('A page being saved cannot be paused or cancelled');
  }
}

module.exports = SavedPageDownload;
