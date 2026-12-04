const ChromeTab = require('./ChromeTab');
const MatchPattern = require('./MatchPattern');

class ChromeWindows {
  static POPOUT_ID_BASE = 100000;
  static BROWSER_WINDOW = Object.freeze({ id: 1, focused: true, incognito: false, alwaysOnTop: false, type: 'normal', state: 'normal' });

  constructor({ broadcast, tabs }) {
    this._broadcast = broadcast;
    this._tabs = tabs;
    this._pages = null;
    this._popouts = new Map();
  }

  usePages(pages) {
    this._pages = pages;
  }

  create(sess, extId, createData) {
    const data = createData || {};
    const url = ChromeWindows._resolve(extId, [].concat(data.url || [])[0]);
    if (!url || !this._pages) return null;
    if (ChromeWindows._isOwnPage(extId, url)) return this._describe(this._openPopout(sess, extId, url, data));
    const tab = this.createTab(sess, extId, { url });
    return tab ? { ...ChromeWindows.BROWSER_WINDOW, id: tab.windowId, tabs: [tab] } : null;
  }

  update(extId, windowId, updateInfo) {
    const popout = this._owned(extId, windowId);
    if (!popout) return null;
    const info = updateInfo || {};
    if (Number.isFinite(info.width) && Number.isFinite(info.height)) popout.win.setSize(Math.round(info.width), Math.round(info.height));
    if (info.focused) popout.win.focus();
    return this._describe(popout);
  }

  remove(extId, windowId) {
    const popout = this._owned(extId, windowId);
    if (popout) popout.win.close();
  }

  createTab(sess, extId, createProperties) {
    const url = ChromeWindows._resolve(extId, createProperties && createProperties.url);
    if (!url || !this._pages) return null;
    if (ChromeWindows._isOwnPage(extId, url)) return this._describe(this._openPopout(sess, extId, url, {})).tabs[0];
    const tab = this._tabs.tabOfCreated(this._pages.openInTab(url));
    return tab ? { ...tab, url: tab.url || url } : null;
  }

  removeTabs(extId, tabIds) {
    for (const tabId of [].concat(tabIds)) {
      const popout = [...this._popouts.values()].find((p) => p.extId === extId && ChromeWindows._tabIdOf(p) === tabId);
      if (popout) popout.win.close();
      else this._tabs.close(tabId);
    }
  }

  tabsMatching(extId, queryInfo) {
    const info = queryInfo || {};
    const byUrl = info.url !== undefined && info.url !== null;
    const byWindow = Number.isInteger(info.windowId) && info.windowId >= ChromeWindows.POPOUT_ID_BASE;
    if (!byUrl && !byWindow) return [];
    return [...this._popouts.values()]
      .filter((popout) => popout.extId === extId)
      .map((popout) => this._describe(popout))
      .filter((win) => !byWindow || win.id === info.windowId)
      .map((win) => win.tabs[0])
      .filter((tab) => !byUrl || [].concat(info.url).some((pattern) => MatchPattern.matches(pattern, tab.url)));
  }

  _openPopout(sess, extId, url, { width, height }) {
    const win = this._pages.openPopout(extId, url, { width, height });
    const id = ChromeWindows.POPOUT_ID_BASE + win.id;
    const popout = { id, extId, win, url };
    this._popouts.set(id, popout);
    win.once('closed', () => {
      this._popouts.delete(id);
      this._broadcast(sess, 'windows', 'onRemoved', (listener) => (listener === extId ? [id] : null));
    });
    return popout;
  }

  _owned(extId, windowId) {
    const popout = this._popouts.get(windowId);
    return popout && popout.extId === extId && !popout.win.isDestroyed() ? popout : null;
  }

  _describe(popout) {
    const { win, id } = popout;
    const bounds = win.getBounds();
    const tab = ChromeTab.fromWebContents(win.webContents, { active: true, index: 0, windowId: id });
    return {
      id, focused: win.isFocused(), incognito: false, alwaysOnTop: false, type: 'popup', state: 'normal',
      left: bounds.x, top: bounds.y, width: bounds.width, height: bounds.height,
      tabs: [{ ...tab, url: tab.url || popout.url }],
    };
  }

  static _tabIdOf(popout) {
    return popout.win.isDestroyed() ? null : popout.win.webContents.id;
  }

  static _isOwnPage(extId, url) {
    return url.startsWith(`chrome-extension://${extId}/`);
  }

  static _resolve(extId, url) {
    if (typeof url !== 'string' || !url.trim()) return null;
    try {
      return new URL(url, `chrome-extension://${extId}/`).href;
    } catch (_) {
      return null;
    }
  }
}

module.exports = ChromeWindows;
