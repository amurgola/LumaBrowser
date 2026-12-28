const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const KWinScripting = require('./KWinScripting');
const KWinWindows = require('./KWinWindows');
const WindowProbe = require('../features/lumabyte/WindowProbe');

class FrontWindow {
  static KWIN_TIMEOUT_MS = 1200;
  static SPECTACLE = 'spectacle';
  static SPECTACLE_ARGS = ['-b', '-n', '-a', '-o'];
  static CAPTURE_TIMEOUT_MS = 6000;
  static FILE_WAIT_MS = 3000;
  static FILE_POLL_MS = 100;

  constructor({ kwin = FrontWindow._ownKWinWindows, probe = new WindowProbe(), run = FrontWindow._run, log = null } = {}) {
    this._kwin = () => kwin(log);
    this._probe = probe;
    this._run = run;
    this._kwinKnown = undefined;
  }

  get canCapture() {
    return this._onKWin();
  }

  async capture() {
    if (!this.canCapture) return null;
    const file = path.join(os.tmpdir(), `luma-front-window-${process.pid}-${Date.now()}.png`);
    try {
      await this._run(FrontWindow.SPECTACLE, [...FrontWindow.SPECTACLE_ARGS, file]);
      const png = await FrontWindow._readWhenWritten(file);
      return png ? { png } : null;
    } catch (_) {
      return null;
    } finally {
      fs.rmSync(file, { force: true });
    }
  }

  get supported() {
    return this._probe.supported || this._onKWin();
  }

  read() {
    if (this._probe.supported) return Promise.resolve(this._readWin32());
    return this._onKWin() ? this._readKWin() : Promise.resolve(null);
  }

  _readWin32() {
    const hwnd = this._probe.foreground();
    const title = hwnd ? this._probe.title(hwnd) : '';
    return title ? { title, app: this._probe.app(hwnd).exe || '' } : null;
  }

  _readKWin() {
    const watcher = this._kwin();
    if (!watcher) return Promise.resolve(null);
    return new Promise((resolve) => {
      const finish = (found) => {
        clearTimeout(timer);
        watcher.stop();
        resolve(found);
      };
      const timer = setTimeout(() => finish(null), FrontWindow.KWIN_TIMEOUT_MS);
      watcher.watch((info) => finish(info && !info.desktop && info.caption ? { title: String(info.caption), app: String(info.cls || '') } : null));
    });
  }

  _onKWin() {
    if (this._kwinKnown === undefined) this._kwinKnown = !!this._kwin();
    return this._kwinKnown;
  }

  static _run(file, args) {
    return new Promise((resolve, reject) => {
      execFile(file, args, { timeout: FrontWindow.CAPTURE_TIMEOUT_MS, windowsHide: true }, (err) => (err ? reject(err) : resolve()));
    });
  }

  static async _readWhenWritten(file) {
    let lastSize = -1;
    for (let waited = 0; waited <= FrontWindow.FILE_WAIT_MS; waited += FrontWindow.FILE_POLL_MS) {
      const size = FrontWindow._sizeOf(file);
      if (size > 0 && size === lastSize) return fs.promises.readFile(file);
      lastSize = size;
      await new Promise((resolve) => setTimeout(resolve, FrontWindow.FILE_POLL_MS));
    }
    return null;
  }

  static _sizeOf(file) {
    try { return fs.statSync(file).size; } catch (_) { return -1; }
  }

  static _ownKWinWindows(log) {
    const scripting = KWinScripting.shared({ log });
    return scripting ? new KWinWindows({ scripting, log }) : null;
  }
}

module.exports = FrontWindow;
