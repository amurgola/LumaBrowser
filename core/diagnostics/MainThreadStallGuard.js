const { monitorEventLoopDelay } = require('perf_hooks');
const IpcHandlerTimer = require('./IpcHandlerTimer');

class MainThreadStallGuard {
  static THRESHOLD_MS = 50;
  static WINDOW_MS = 1000;
  static RESOLUTION_MS = 10;
  static NS_PER_MS = 1e6;
  static TAG = '[main-stall]';

  constructor({ ipcMain, log = console, thresholdMs = MainThreadStallGuard.THRESHOLD_MS, monitor = monitorEventLoopDelay, timers = { setInterval, clearInterval } } = {}) {
    this._ipcMain = ipcMain;
    this._log = log;
    this._thresholdMs = thresholdMs;
    this._monitor = monitor;
    this._timers = timers;
    this._histogram = null;
    this._interval = null;
    this._ipcTimer = new IpcHandlerTimer({ thresholdMs, onSlow: (channel, ms) => this._reportSlowHandler(channel, ms) });
  }

  start() {
    if (this._ipcMain) this._ipcTimer.install(this._ipcMain);
    this._startLoopMonitor();
    return this;
  }

  stop() {
    if (this._interval) this._timers.clearInterval(this._interval);
    if (this._histogram) this._histogram.disable();
    this._interval = null;
  }

  _startLoopMonitor() {
    this._histogram = this._monitor({ resolution: MainThreadStallGuard.RESOLUTION_MS });
    this._histogram.enable();
    this._interval = this._timers.setInterval(() => this._checkWindow(), MainThreadStallGuard.WINDOW_MS);
    if (this._interval && typeof this._interval.unref === 'function') this._interval.unref();
  }

  _checkWindow() {
    const maxMs = this._histogram.max / MainThreadStallGuard.NS_PER_MS;
    this._histogram.reset();
    const channels = this._ipcTimer.takeWindowChannels();
    if (maxMs < this._thresholdMs) return;
    const around = channels.length ? channels.join(', ') : 'none';
    this._log.warn(`${MainThreadStallGuard.TAG} event loop blocked up to ${Math.round(maxMs)} ms in the last ${MainThreadStallGuard.WINDOW_MS / 1000} s; ipc around it: ${around}`);
  }

  _reportSlowHandler(channel, ms) {
    this._log.warn(`${MainThreadStallGuard.TAG} ipc ${channel} held the main thread ${ms} ms (synchronous part)`);
  }
}

module.exports = MainThreadStallGuard;
