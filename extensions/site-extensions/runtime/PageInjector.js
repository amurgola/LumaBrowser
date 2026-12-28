const PageScripts = require('./PageScripts');
const SiteMatch = require('../SiteMatch');
const UserTabs = require('./UserTabs');

class PageInjector {
  static NO_STATUS = Object.freeze({ site: null, activeIds: Object.freeze([]), stale: false });
  static SYNC_TIMEOUT_MS = 5000;
  static SETTLE_TIMEOUT_MS = 20000;

  constructor({ browser, enabledFor, onError = () => {}, onStatus = () => {} }) {
    this._browser = browser;
    this._enabledFor = enabledFor;
    this._onError = onError;
    this._onStatus = onStatus;
    this._statuses = new Map();
    this._generations = new Map();
    this._settling = new Map();
    this._unsubscribes = [];
  }

  start() {
    if (this._unsubscribes.length || !this._browser) return;
    this._unsubscribes = [
      this._browser.onTabNavigated((tabId, url) => { this.sync(tabId, url).catch(() => {}); }),
      this._browser.onTabClosed((tabId) => this._forget(tabId)),
    ];
  }

  stop() {
    for (const unsubscribe of this._unsubscribes) { try { unsubscribe(); } catch (_) {} }
    this._unsubscribes = [];
    this._statuses.clear();
    this._generations.clear();
    this._settling.clear();
  }

  statusOf(tabId) {
    return this._statuses.get(tabId) || { tabId, url: null, ...PageInjector.NO_STATUS };
  }

  async sync(tabId, url) {
    const generation = (this._generations.get(tabId) || 0) + 1;
    this._generations.set(tabId, generation);
    const wanted = await this._wantedFor(tabId, url);
    const before = this._statuses.get(tabId);
    if (!wanted.length && !(before && before.touched)) return this._remember(tabId, generation, url, [], { stale: false, left: 0 });
    const page = await this._place(tabId, wanted);
    this._watch(tabId, wanted);
    return this._remember(tabId, generation, url, wanted, page);
  }

  async syncAll() {
    const tabs = await UserTabs.list(this._browser);
    return Promise.all(tabs.map((tab) => this.sync(tab.id, tab.url)));
  }

  settled(tabId) {
    return this._settling.get(tabId) || Promise.resolve();
  }

  async _wantedFor(tabId, url) {
    if (!SiteMatch.siteOf(url)) return [];
    const tabs = await UserTabs.list(this._browser);
    return tabs.some((tab) => tab.id === tabId) ? this._enabledFor(url) : [];
  }

  async _place(tabId, wanted) {
    const reply = await this._run(tabId, PageScripts.sync(wanted), PageInjector.SYNC_TIMEOUT_MS);
    if (reply.result) return reply.result;
    if (!reply.error || wanted.length < 2) {
      if (reply.error) this._report(wanted[0], reply.error);
      return { stale: false, left: wanted.length };
    }
    return this._placeOneByOne(tabId, wanted);
  }

  async _placeOneByOne(tabId, wanted) {
    const kept = [];
    let page = { stale: false, left: 0 };
    for (const extension of wanted) {
      const reply = await this._run(tabId, PageScripts.sync([...kept, extension]), PageInjector.SYNC_TIMEOUT_MS);
      if (reply.result) { kept.push(extension); page = reply.result; } else if (reply.error) this._report(extension, reply.error);
    }
    return page;
  }

  _watch(tabId, wanted) {
    const watched = wanted.filter((extension) => extension.js || extension.lastError);
    if (!watched.length) {
      this._settling.delete(tabId);
      return;
    }
    const settling = this._run(tabId, PageScripts.settled(watched.map((extension) => extension.id)), PageInjector.SETTLE_TIMEOUT_MS)
      .then((reply) => this._reportAll(watched, reply.result))
      .catch(() => {});
    this._settling.set(tabId, settling);
  }

  _reportAll(watched, errors) {
    if (!errors) return;
    for (const extension of watched) {
      if (Object.hasOwn(errors, extension.id)) this._report(extension, errors[extension.id]);
    }
  }

  _report(extension, error) {
    if ((error || null) !== (extension.lastError || null)) this._onError(extension, error || null);
  }

  async _run(tabId, script, timeoutMs) {
    const execute = typeof this._browser.executeJsNow === 'function' ? 'executeJsNow' : 'executeJs';
    let timer = null;
    const unanswered = new Promise((resolve) => { timer = setTimeout(() => resolve(null), timeoutMs); });
    try {
      const reply = await Promise.race([this._browser[execute](tabId, script), unanswered]);
      if (!reply) return {};
      if (!reply.success) return { error: reply.error || 'The page did not run the script' };
      return { result: reply.data ? reply.data.result : null };
    } catch (err) {
      return { error: (err && err.message) || String(err) };
    } finally {
      clearTimeout(timer);
    }
  }

  _remember(tabId, generation, url, wanted, { stale, left }) {
    if (this._generations.get(tabId) !== generation) return this.statusOf(tabId);
    const status = {
      tabId, url, site: SiteMatch.siteOf(url), activeIds: wanted.map((extension) => extension.id), stale: !!stale, touched: left > 0,
    };
    this._statuses.set(tabId, status);
    this._onStatus(status);
    return status;
  }

  _forget(tabId) {
    this._statuses.delete(tabId);
    this._generations.delete(tabId);
    this._settling.delete(tabId);
  }
}

module.exports = PageInjector;
