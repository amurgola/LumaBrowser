const TabRegistry = require('./TabRegistry');

class SignInFlags {
  static MAX_REASON = 200;
  static MAX_REPORTER = 64;

  constructor({ registry, channel }) {
    this._registry = registry;
    this._channel = channel;
  }

  report(tabId, { reporter, reason } = {}) {
    const entry = this._registry.get(tabId);
    if (!entry) return TabRegistry.notFound(tabId);
    if (!entry.keepAlive) return { success: false, error: 'Only a persisted tab can be flagged as signed out' };
    const name = SignInFlags._clip(reporter, SignInFlags.MAX_REPORTER);
    if (!name) return { success: false, error: 'A reporter name is required' };
    const text = SignInFlags._clip(reason, SignInFlags.MAX_REASON);
    const held = entry.signInReports.get(name);
    if (held && held.reason === text) return { success: true, changed: false };
    this._store(entry, name, text);
    this._channel.broadcast(entry);
    return { success: true, changed: true };
  }

  clear(tabId, reporter) {
    const entry = this._registry.get(tabId);
    if (!entry) return TabRegistry.notFound(tabId);
    const name = SignInFlags._clip(reporter, SignInFlags.MAX_REPORTER);
    if (!entry.signInReports.delete(name)) return { success: true, changed: false };
    this._channel.broadcast(entry);
    return { success: true, changed: true };
  }

  dropAll(entry) {
    entry.signInReports.clear();
  }

  static summary(entry) {
    const reports = entry && entry.signInReports;
    if (!reports || !reports.size) return null;
    const names = [...reports.keys()];
    return { reason: reports.get(names[names.length - 1]).reason, reporters: names };
  }

  _store(entry, name, reason) {
    entry.signInReports.delete(name);
    entry.signInReports.set(name, { reason });
  }

  static _clip(value, max) {
    const text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
    return text.length > max ? `${text.slice(0, max - 3)}...` : text;
  }
}

module.exports = SignInFlags;
