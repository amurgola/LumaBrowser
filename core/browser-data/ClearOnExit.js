const BrowsingDataClearer = require('./BrowsingDataClearer');

class ClearOnExit {
  static START_LIMIT_MS = 10000;

  constructor({ store, clearer, log = console, now = () => Date.now() }) {
    this._store = store;
    this._clearer = clearer;
    this._log = log;
    this._now = now;
  }

  getSelection() {
    const { kinds } = this._store.read();
    return Object.fromEntries(BrowsingDataClearer.KINDS.map((kind) => [kind, kinds.includes(kind)]));
  }

  setSelection(selection) {
    const kinds = BrowsingDataClearer.KINDS.filter((kind) => !!(selection && selection[kind]));
    this._store.write({ kinds, owed: kinds.length > 0 });
    return this.getSelection();
  }

  isOwed() {
    const { kinds, owed } = this._store.read();
    return !!owed && kinds.length > 0;
  }

  async settleStart() {
    const { kinds } = this._store.read();
    if (kinds.length === 0) return;
    if (this.isOwed()) await this._clearWithin(ClearOnExit.START_LIMIT_MS, 'at start, the last run ended before it could');
    this._setOwed(true);
  }

  async clearAtQuit(limitMs) {
    if (!this.isOwed()) return false;
    return this._clearWithin(limitMs, 'at quit');
  }

  async _clearWithin(limitMs, when) {
    const startedAt = this._now();
    const cleared = await ClearOnExit._withLimit(this._clearTicked(), limitMs);
    if (cleared) {
      this._setOwed(false);
      this._log.log(`[clear-on-exit] cleared ${this._store.read().kinds.join(', ')} ${when} (${this._now() - startedAt} ms)`);
    } else {
      this._log.warn(`[clear-on-exit] not finished ${when}; the next start clears`);
    }
    return cleared;
  }

  async _clearTicked() {
    try {
      const result = await this._clearer.clear({ range: 'all', ...this.getSelection() });
      return !!(result && result.success);
    } catch (err) {
      this._log.warn('[clear-on-exit] clearing failed:', err && err.message);
      return false;
    }
  }

  _setOwed(owed) {
    this._store.write({ kinds: this._store.read().kinds, owed });
  }

  static async _withLimit(work, limitMs) {
    let timer;
    const limit = new Promise((resolve) => { timer = setTimeout(() => resolve(false), limitMs); });
    try {
      return await Promise.race([work, limit]);
    } finally {
      clearTimeout(timer);
    }
  }
}

module.exports = ClearOnExit;
