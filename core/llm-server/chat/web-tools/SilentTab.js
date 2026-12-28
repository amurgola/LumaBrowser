const PageClassifier = require('./PageClassifier');

class SilentTab {
  static PARTITION = 'persist:websearch';
  static DEFAULT_SETTLE_MS = 12000;
  static MIN_SETTLE_MS = 3000;
  static POLL_INTERVAL_MS = 400;
  static STABLE_MIN_CHARS = 500;
  static OUT_OF_TIME = Symbol('out of time');
  static WATCHER_WAIT_MS = 2000;

  static make(browserService, options) {
    const tab = new SilentTab(browserService, options);
    return (url, opts) => tab.render(url, opts);
  }

  constructor(browserService, { partition = SilentTab.PARTITION, isAborted = () => false, watcher = null } = {}) {
    this._browser = browserService;
    this._partition = partition;
    this._isAborted = isAborted;
    this._watcher = watcher;
  }

  async render(url, opts = {}) {
    const deadline = Date.now() + SilentTab._settleMs(opts);
    const best = { any: '', clean: '' };
    const opened = { done: false, tabId: null };
    const opening = this._open(url, opened);
    const reading = opening.then((tabId) => (tabId == null ? null
      : this._waitForContent(tabId, SilentTab._sourceType(opts), opts.needle || null, deadline, best)));
    const content = await this._withinBudget(reading, deadline);
    await this._closeWhenOpen(opening, opened);
    return content === SilentTab.OUT_OF_TIME ? SilentTab._bestOf(best) : content;
  }

  static _sourceType(opts) {
    return opts.html ? 'full' : (opts.mode || 'markdown');
  }

  static _settleMs(opts) {
    return Math.max(Number(opts.timeoutMs) || SilentTab.DEFAULT_SETTLE_MS, SilentTab.MIN_SETTLE_MS);
  }

  async _open(url, opened) {
    const created = await this._browser.createTab(url, { silent: true, kind: 'user', partition: this._partition });
    const tab = created && created.tab;
    opened.tabId = tab ? (tab.id != null ? tab.id : tab.tabId) : null;
    opened.done = true;
    if (opened.tabId != null) await this._tellWatcher('opened', opened.tabId);
    return opened.tabId;
  }

  async _withinBudget(reading, deadline) {
    let timer = null;
    const expired = new Promise((resolve) => {
      const scheduleCheck = () => { timer = setTimeout(check, Math.min(SilentTab.POLL_INTERVAL_MS, deadline - Date.now())); };
      const check = () => {
        if (Date.now() >= deadline || this._isAborted()) resolve(SilentTab.OUT_OF_TIME);
        else scheduleCheck();
      };
      scheduleCheck();
    });
    try {
      return await Promise.race([reading, expired]);
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async _waitForContent(tabId, type, needle, deadline, best) {
    let previousLength = -1;
    while (Date.now() < deadline && !this._isAborted()) {
      const source = await this._snapshot(tabId, type);
      if (source.length > best.any.length) best.any = source;
      if (PageClassifier.isChallenge(source)) { previousLength = -1; continue; }
      if (source.length > best.clean.length) best.clean = source;
      if (SilentTab._isSettled(source, needle, previousLength)) return source;
      previousLength = source.length;
    }
    return SilentTab._bestOf(best);
  }

  static _bestOf(best) {
    return best.clean || best.any || null;
  }

  static _isSettled(source, needle, previousLength) {
    if (needle) return source.includes(needle);
    return source.trim().length > SilentTab.STABLE_MIN_CHARS && source.length === previousLength;
  }

  async _snapshot(tabId, type) {
    await new Promise((resolve) => setTimeout(resolve, SilentTab.POLL_INTERVAL_MS));
    const result = await this._browser.getSource(tabId, { type });
    return result && result.success && typeof result.source === 'string' ? result.source : '';
  }

  async _closeWhenOpen(opening, opened) {
    if (opened.done) {
      await this._close(opened.tabId);
      return;
    }
    opening.then((tabId) => this._close(tabId), () => {});
  }

  async _close(tabId) {
    if (tabId == null) return;
    await this._tellWatcher('closing', tabId);
    try {
      await this._browser.closeTab(tabId);
    } catch (_) {}
  }

  async _tellWatcher(event, tabId) {
    if (!this._watcher || typeof this._watcher[event] !== 'function') return;
    let timer = null;
    const waitedEnough = new Promise((resolve) => { timer = setTimeout(resolve, SilentTab.WATCHER_WAIT_MS); });
    try {
      await Promise.race([Promise.resolve().then(() => this._watcher[event](tabId)), waitedEnough]);
    } catch (_) {
    } finally {
      clearTimeout(timer);
    }
  }
}

module.exports = SilentTab;
