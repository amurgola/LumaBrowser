const { performance } = require('perf_hooks');

class IpcHandlerTimer {
  static REGISTER_METHODS = ['handle', 'handleOnce', 'on', 'once', 'addListener', 'prependListener', 'prependOnceListener'];
  static REMOVE_METHODS = ['removeListener', 'off'];

  constructor({ thresholdMs, onSlow, now = () => performance.now() }) {
    this._thresholdMs = thresholdMs;
    this._onSlow = onSlow;
    this._now = now;
    this._wrappedByListener = new WeakMap();
    this._inFlight = new Map();
    this._activeInWindow = new Set();
  }

  install(ipcMain) {
    for (const method of IpcHandlerTimer.REGISTER_METHODS) this._patchRegister(ipcMain, method);
    for (const method of IpcHandlerTimer.REMOVE_METHODS) this._patchRemove(ipcMain, method);
  }

  takeWindowChannels() {
    const channels = new Set([...this._activeInWindow, ...this._inFlight.keys()]);
    this._activeInWindow.clear();
    return [...channels];
  }

  wrap(channel, listener) {
    if (typeof listener !== 'function') return listener;
    const timer = this;
    const wrapped = function timedIpcListener(...args) {
      return timer._timeCall(channel, () => listener.apply(this, args));
    };
    this._wrappedByListener.set(listener, wrapped);
    return wrapped;
  }

  _patchRegister(ipcMain, method) {
    const original = ipcMain[method];
    if (typeof original !== 'function') return;
    ipcMain[method] = (channel, listener) => original.call(ipcMain, channel, this.wrap(channel, listener));
  }

  _patchRemove(ipcMain, method) {
    const original = ipcMain[method];
    if (typeof original !== 'function') return;
    ipcMain[method] = (channel, listener) => original.call(ipcMain, channel, this._wrappedByListener.get(listener) || listener);
  }

  _timeCall(channel, call) {
    this._activeInWindow.add(channel);
    const startedAt = this._now();
    let result;
    try {
      result = call();
    } finally {
      this._reportIfSlow(channel, this._now() - startedAt);
    }
    if (result && typeof result.then === 'function') this._trackInFlight(channel, result);
    return result;
  }

  _reportIfSlow(channel, elapsedMs) {
    if (elapsedMs < this._thresholdMs) return;
    try { this._onSlow(channel, Math.round(elapsedMs)); } catch (_) {}
  }

  _trackInFlight(channel, promise) {
    this._inFlight.set(channel, (this._inFlight.get(channel) || 0) + 1);
    const settle = () => {
      const left = (this._inFlight.get(channel) || 1) - 1;
      if (left > 0) this._inFlight.set(channel, left);
      else this._inFlight.delete(channel);
      this._activeInWindow.add(channel);
    };
    promise.then(settle, settle);
  }
}

module.exports = IpcHandlerTimer;
