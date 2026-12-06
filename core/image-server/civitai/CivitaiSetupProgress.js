const FreeSpaceGuard = require('../../shared/download/FreeSpaceGuard');

class CivitaiSetupProgress {
  static DERIVING = 'Deriving the settings from the page and its sample images';

  static FINISHING = 'Writing the model settings';

  constructor({ progress = () => {}, forward = () => {}, onEvent = () => {}, finishing = CivitaiSetupProgress.FINISHING } = {}) {
    this._progress = progress;
    this._finishing = finishing;
    this._forward = forward;
    this._onEvent = onEvent;
    this._file = '';
    this._percent = null;
    this._downloaded = false;
    this._recipe = null;
  }

  get send() {
    return (type, payload) => this.handle(type, payload || {});
  }

  handle(type, payload) {
    this._onEvent(type);
    this._forward(type, payload);
    const text = this._textFor(type, payload);
    if (text) this._progress(text);
  }

  _textFor(type, payload) {
    switch (type) {
      case 'start': return this._started(payload);
      case 'file-start': return this._fileStarted(payload);
      case 'download': return this._downloading(payload);
      case 'verify': return `Checking ${this._file}`;
      case 'file-done': this._downloaded = true; return this._afterDownload();
      case 'recipe': return this._recipeStage(payload);
      default: return null;
    }
  }

  _started(payload) {
    const first = Array.isArray(payload.files) && payload.files[0];
    this._file = (first && first.file) || this._file;
    return `Starting the download of ${this._file || 'the model'}`;
  }

  _fileStarted(payload) {
    this._file = payload.file || this._file;
    this._percent = null;
    return null;
  }

  _downloading({ received, total }) {
    if (!(total > 0)) return `Downloading ${FreeSpaceGuard.format(received)}: ${this._file}`;
    const percent = Math.floor((received / total) * 100);
    if (percent === this._percent) return null;
    this._percent = percent;
    return `Downloading ${percent}% of ${FreeSpaceGuard.format(total)}: ${this._file}`;
  }

  _recipeStage({ stage }) {
    this._recipe = stage;
    return this._downloaded ? this._afterDownload() : null;
  }

  _afterDownload() {
    return this._recipe === 'reading' ? CivitaiSetupProgress.DERIVING : this._finishing;
  }
}

module.exports = CivitaiSetupProgress;
