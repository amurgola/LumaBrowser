const SessionBusCall = require('./SessionBusCall');

class NotificationDaemonProbe {
  static SERVICE = 'org.freedesktop.Notifications';
  static CHECK_MS = 30 * 1000;
  static START_RETRY_MS = 5 * 60 * 1000;
  static START_TIMEOUT_MS = 30 * 1000;

  constructor({ platform = process.platform, bus = new SessionBusCall(), now = Date.now, log = console, timers = { setInterval, clearInterval } } = {}) {
    this._watched = platform === 'linux';
    this._bus = bus;
    this._now = now;
    this._log = log;
    this._timers = timers;
    this._available = true;
    this._lastStartAt = null;
    this._inFlight = null;
    this._timer = null;
  }

  isAvailable() {
    return this._available;
  }

  start() {
    if (!this._watched || this._timer) return;
    this.refresh();
    this._timer = this._timers.setInterval(() => this.refresh(), NotificationDaemonProbe.CHECK_MS);
    if (this._timer && typeof this._timer.unref === 'function') this._timer.unref();
  }

  stop() {
    if (this._timer) this._timers.clearInterval(this._timer);
    this._timer = null;
  }

  refresh() {
    if (!this._watched) return Promise.resolve(true);
    if (!this._inFlight) this._inFlight = this._check().finally(() => { this._inFlight = null; });
    return this._inFlight;
  }

  async _check() {
    const owned = await this._hasOwner();
    if (owned === null) return this._available;
    if (owned || !this._startDue()) return this._settle(owned);
    this._settle(false);
    return this._settle(await this._startService());
  }

  async _hasOwner() {
    try {
      return NotificationDaemonProbe._readBoolean(await this._bus.call('NameHasOwner', NotificationDaemonProbe.SERVICE));
    } catch (_) {
      return null;
    }
  }

  _startDue() {
    return this._lastStartAt === null || this._now() - this._lastStartAt >= NotificationDaemonProbe.START_RETRY_MS;
  }

  async _startService() {
    this._lastStartAt = this._now();
    try {
      await this._bus.call('StartServiceByName', NotificationDaemonProbe.SERVICE, 0, { timeoutMs: NotificationDaemonProbe.START_TIMEOUT_MS });
    } catch (_) {
      return false;
    }
    return (await this._hasOwner()) === true;
  }

  _settle(available) {
    if (available !== this._available) this._logChange(available);
    this._available = available;
    return available;
  }

  _logChange(available) {
    this._log.log(available
      ? '[notifications] the desktop notification service answers again; desktop notifications are back on'
      : '[notifications] nothing answers as the desktop notification service (org.freedesktop.Notifications); notifications stay inside the app until it does');
  }

  static _readBoolean(reply) {
    const text = String(reply || '');
    if (/\btrue\b/.test(text)) return true;
    if (/\bfalse\b/.test(text)) return false;
    return null;
  }
}

module.exports = NotificationDaemonProbe;
