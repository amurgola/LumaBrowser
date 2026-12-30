const RelayClient = require('../relay/RelayClient');
const RelayConfigFile = require('../relay/RelayConfigFile');
const StreamPageScripts = require('./StreamPageScripts');
const StreamUrl = require('./StreamUrl');

class StreamTabs {
  static LOAD_MS = 15000;

  constructor({ browser, relay, settings, page }) {
    this._browser = browser;
    this._relay = relay;
    this._settings = settings;
    this._page = page;
  }

  async open(host, app, { show = true } = {}) {
    const origin = await this._relay.origin();
    const url = StreamUrl.stream(origin, { hostId: host.id, appId: app.id, settings: this._settings.read() });
    const existing = (await this._streams(origin)).find((stream) => stream.hostId === host.id);
    const tabId = existing ? await this._reuse(existing, origin, url) : await this._create(origin, url, host, show);
    if (show && existing) this._show(tabId);
    return { tabId, url };
  }

  async tabOf(hostId) {
    const stream = (await this.streams()).find((candidate) => candidate.hostId === hostId);
    return stream ? stream.tabId : null;
  }

  async streams() {
    return this._streams(StreamUrl.origin(this._settings.read().port));
  }

  async close(hostId) {
    const tabId = await this.tabOf(hostId);
    if (tabId == null) return false;
    await this._browser.closeTab(tabId);
    return true;
  }

  async reconnectAll() {
    const origin = await this._relay.origin();
    for (const stream of await this._streams(origin)) {
      await this._load(stream.tabId, origin, stream.url).catch(() => {});
    }
  }

  async _streams(origin) {
    const listed = await this._browser.getTabs({ includeSilent: true });
    const tabs = (listed && listed.tabs) || [];
    return tabs
      .map((tab) => ({ tabId: tab.id, url: tab.url, ...StreamUrl.parse(tab.url, origin) }))
      .filter((stream) => stream.hostId != null);
  }

  async _reuse(existing, origin, url) {
    if (existing.url !== url) await this._load(existing.tabId, origin, url);
    return existing.tabId;
  }

  async _create(origin, url, host, show) {
    const created = await this._browser.createTab(StreamUrl.signInPage(origin), { activate: show, title: host.name });
    const tab = created && (created.tab || created);
    if (!tab || tab.id == null) throw new Error((created && created.error) || 'The tab could not be opened.');
    await this._signInThenGo(tab.id, url);
    return tab.id;
  }

  async _load(tabId, origin, url) {
    await this._browser.navigate(tabId, StreamUrl.signInPage(origin));
    await this._signInThenGo(tabId, url);
  }

  async _signInThenGo(tabId, url) {
    await this._browser.waitForLoad(tabId, StreamTabs.LOAD_MS);
    const client = await this._relay.client();
    const session = { name: RelayClient.COOKIE, token: await client.sessionToken(), maxAgeSeconds: RelayConfigFile.SESSION_SECONDS };
    await this._browser.executeJs(tabId, StreamPageScripts.call(StreamPageScripts.SET_SESSION, session));
    await this._browser.navigate(tabId, url);
    this._watchForPicture(tabId);
  }

  _watchForPicture(tabId) {
    this._page.waitUntilStreaming(tabId).catch(() => {});
  }

  _show(tabId) {
    const tabs = this._tabViews();
    if (!tabs) return;
    if (typeof tabs.showTab === 'function') tabs.showTab(tabId); else tabs.switchToTab(tabId);
  }

  _tabViews() {
    const manager = typeof this._browser.getTabManager === 'function' ? this._browser.getTabManager() : null;
    return (manager && manager.tabViewManager) || null;
  }
}

module.exports = StreamTabs;
