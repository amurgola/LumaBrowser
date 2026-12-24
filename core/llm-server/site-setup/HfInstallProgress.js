const ByteLadder = require('../../shared/format/ByteLadder');

class HfInstallProgress {
  static MIN_INTERVAL_MS = 300;

  constructor({ progress, file, now = Date.now }) {
    this._progress = progress;
    this._file = file;
    this._now = now;
    this._current = file;
    this._part = '';
    this._lastAt = -Infinity;
    this._lastPrefix = '';
  }

  on(type, payload) {
    const p = payload || {};
    if (type === 'start') this._step(`Starting the download of ${this._file}`);
    else if (type === 'part') this._onPart(p);
    else if (type === 'companion-start') this._onCompanion(p);
    else if (type === 'resume') this._step(`Resuming ${this._current}`);
    else if (type === 'download') this._bytes(`Downloading ${this._current}${this._part}`, p.received, p.total);
    else if (type === 'verify') this._bytes(`Checking ${this._current}${this._part}`, p.read, p.total);
    else if (type === 'done') this._step('Finishing the install');
  }

  _onPart(p) {
    this._part = `, part ${p.index} of ${p.count}`;
    this._step(`Downloading ${this._current}${this._part}`);
  }

  _onCompanion(p) {
    this._current = p.label ? `the ${p.label}` : (p.file || 'a companion file');
    this._part = '';
    this._step(`Downloading ${this._current}`);
  }

  _bytes(prefix, done, total) {
    const now = this._now();
    if (prefix === this._lastPrefix && now - this._lastAt < HfInstallProgress.MIN_INTERVAL_MS) return;
    this._lastAt = now;
    this._lastPrefix = prefix;
    const amount = total ? `${HfInstallProgress._size(done)} of ${HfInstallProgress._size(total)} (${Math.floor((done / total) * 100)}%)` : HfInstallProgress._size(done);
    this._progress(`${prefix}: ${amount}`);
  }

  _step(text) {
    this._lastPrefix = '';
    this._progress(text);
  }

  static _size(bytes) {
    return ByteLadder.format(bytes, { zero: '0 B' });
  }
}

module.exports = HfInstallProgress;
