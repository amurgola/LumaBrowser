const fs = require('fs');
const childProcess = require('child_process');

class RelayProcess {
  static READY_MS = 15000;
  static POLL_MS = 150;
  static STOP_MS = 2000;
  static LOG_TAIL = 400;

  constructor({ folders, isAnswering, spawn = childProcess.spawn, files = fs, readyMs = RelayProcess.READY_MS, pollMs = RelayProcess.POLL_MS, stopMs = RelayProcess.STOP_MS }) {
    this._folders = folders;
    this._isAnswering = isAnswering;
    this._spawn = spawn;
    this._files = files;
    this._readyMs = readyMs;
    this._pollMs = pollMs;
    this._stopMs = stopMs;
    this._child = null;
  }

  isRunning() {
    return !!this._child;
  }

  async start() {
    if (this._child) return;
    await this._files.promises.rm(this._folders.logFile, { force: true });
    const child = this._launch();
    try {
      await this._untilAnswering(child);
    } catch (error) {
      await this.stop();
      throw error;
    }
  }

  async stop() {
    const child = this._child;
    if (!child) return;
    this._child = null;
    const gone = new Promise((resolve) => child.once('exit', resolve));
    child.kill();
    const waited = new Promise((resolve) => { setTimeout(resolve, this._stopMs).unref(); });
    await Promise.race([gone, waited]);
    if (child.exitCode == null && child.signalCode == null) child.kill('SIGKILL');
  }

  _launch() {
    const child = this._spawn(this._folders.program, ['--config-path', this._folders.configFile], {
      cwd: this._folders.packageDir, stdio: 'ignore', windowsHide: true,
    });
    child.once('exit', () => { if (this._child === child) this._child = null; });
    child.once('error', () => { if (this._child === child) this._child = null; });
    this._child = child;
    return child;
  }

  async _untilAnswering(child) {
    const deadline = Date.now() + this._readyMs;
    while (Date.now() < deadline) {
      if (this._child !== child) throw new Error(`The relay stopped as it started. ${this._logTail()}`.trim());
      if (await this._isAnswering()) return;
      await new Promise((resolve) => setTimeout(resolve, this._pollMs));
    }
    throw new Error(`The relay did not answer in time. ${this._logTail()}`.trim());
  }

  _logTail() {
    try {
      return this._files.readFileSync(this._folders.logFile, 'utf8').trim().slice(-RelayProcess.LOG_TAIL);
    } catch (_) {
      return '';
    }
  }
}

module.exports = RelayProcess;
