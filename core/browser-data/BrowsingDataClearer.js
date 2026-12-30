const DownloadManager = require('../browser/DownloadManager');
const PersistedTabList = require('../browser/tab-view/PersistedTabList');

class BrowsingDataClearer {
  static KINDS = ['history', 'cookies', 'cache', 'downloads'];
  static RANGES = { hour: 60 * 60 * 1000, day: 24 * 60 * 60 * 1000, week: 7 * 24 * 60 * 60 * 1000, month: 28 * 24 * 60 * 60 * 1000, all: null };
  static SHARED_PARTITION = 'persist:main';

  constructor({ history, db, getTabViewManager, sessionFor, now = () => Date.now() }) {
    this._db = db;
    this._history = history;
    this._tvm = getTabViewManager || (() => null);
    this._sessionFor = sessionFor;
    this._now = now;
  }

  async clear(what = {}) {
    const span = Object.prototype.hasOwnProperty.call(BrowsingDataClearer.RANGES, what.range) ? BrowsingDataClearer.RANGES[what.range] : null;
    const since = span == null ? null : new Date(this._now() - span).toISOString();
    const cleared = [];
    if (what.history) {
      this._history.clear(since ? { since } : {});
      cleared.push('history');
    }
    if (what.downloads) {
      this._downloads().clearFinished(since ? Date.parse(since) : null);
      cleared.push('downloads');
    }
    const sessions = (what.cookies || what.cache) ? this._sessions() : [];
    if (what.cookies) {
      if (!await BrowsingDataClearer._onEvery(sessions, BrowsingDataClearer._clearSiteData)) return { success: false, cleared, error: 'Could not clear cookies and site data' };
      cleared.push('cookies');
    }
    if (what.cache) {
      if (!await BrowsingDataClearer._onEvery(sessions, (s) => s.clearCache())) return { success: false, cleared, error: 'Could not clear the cache' };
      cleared.push('cache');
    }
    return { success: true, cleared };
  }

  static async _onEvery(sessions, clearOne) {
    const results = await Promise.allSettled(sessions.map(clearOne));
    return results.every((result) => result.status === 'fulfilled');
  }

  static async _clearSiteData(session) {
    await session.clearStorageData();
    await session.cookies.flushStore();
  }

  _downloads() {
    const tvm = this._tvm();
    return (tvm && tvm.downloads) || new DownloadManager({ db: this._db });
  }

  _sessions() {
    const out = new Set();
    const stored = new PersistedTabList(this._db).read().map((tab) => tab.partition).filter(Boolean);
    for (const partition of new Set([BrowsingDataClearer.SHARED_PARTITION, ...stored])) {
      try { out.add(this._sessionFor(partition)); } catch (_) {}
    }
    const tvm = this._tvm();
    if (tvm && tvm.tabs) {
      for (const entry of tvm.tabs.values()) {
        if (entry && typeof entry.isRegularBrowsing === 'function' && entry.isRegularBrowsing() && entry.webContents) out.add(entry.webContents.session);
      }
    }
    return [...out].filter(Boolean);
  }
}

module.exports = BrowsingDataClearer;
