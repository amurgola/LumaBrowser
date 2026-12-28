const { EventEmitter } = require('events');
const ChildProcessRegistry = require('../../../shell/ChildProcessRegistry');
const LinuxProcessTable = require('./LinuxProcessTable');

class AdoptedProcess extends EventEmitter {
  static POLL_MS = 2000;
  static KILL_POLL_MS = 100;
  static UNKNOWN_EXIT_CODE = -1;

  constructor({ pid, name, platform = process.platform, isRunning = AdoptedProcess.isRunning, killNamed = ChildProcessRegistry.killTreeNamed, signal = process.kill }) {
    super();
    this.pid = pid;
    this.name = name;
    this.stdout = new EventEmitter();
    this.stderr = new EventEmitter();
    this.exitCode = null;
    this.signalCode = null;
    this.killsOwnTree = platform === 'win32';
    this._platform = platform;
    this._isRunning = isRunning;
    this._killNamed = killNamed;
    this._signal = signal;
    this._lastSignal = null;
    this._timer = null;
    this._watch(AdoptedProcess.POLL_MS);
  }

  static isRunning(pid, name, { platform = process.platform, nameOf = LinuxProcessTable.nameOf, signal = process.kill } = {}) {
    if (platform === 'linux') return nameOf(pid) === name;
    try {
      signal(pid, 0);
      return true;
    } catch (err) {
      return !!err && err.code === 'EPERM';
    }
  }

  kill(signal = 'SIGTERM') {
    if (this._ended()) return false;
    this._lastSignal = signal;
    this._sendSignal(signal);
    this._watch(AdoptedProcess.KILL_POLL_MS);
    return true;
  }

  _sendSignal(signal) {
    try {
      if (this._platform === 'win32') this._killNamed(this.pid, this.name, { platform: this._platform });
      else if (this._isRunning(this.pid, this.name, { platform: this._platform })) this._signal(this.pid, signal);
    } catch (_) {}
  }

  _watch(everyMs) {
    clearInterval(this._timer);
    this._timer = setInterval(() => this._check(), everyMs);
    if (typeof this._timer.unref === 'function') this._timer.unref();
  }

  _check() {
    if (this._ended() || this._isRunning(this.pid, this.name, { platform: this._platform })) return;
    clearInterval(this._timer);
    this._timer = null;
    this.signalCode = this._lastSignal;
    this.exitCode = this._lastSignal ? null : AdoptedProcess.UNKNOWN_EXIT_CODE;
    this.emit('exit', this.exitCode, this.signalCode);
  }

  _ended() {
    return this.exitCode != null || this.signalCode != null;
  }
}

module.exports = AdoptedProcess;
