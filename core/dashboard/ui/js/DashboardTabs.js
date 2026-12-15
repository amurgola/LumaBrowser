import ExtensionWidgetMount from './ExtensionWidgetMount.js';

export default class DashboardTabs {
  static GRID = 'grid';
  static GRID_TITLE = 'Overview';
  static STORAGE_KEY = 'dashboard.tab';

  constructor({ chrome, win, api, catalog, onGrid = () => {} }) {
    this._chrome = chrome;
    this._win = win;
    this._api = api;
    this._catalog = catalog;
    this._onGrid = onGrid;
    this._current = DashboardTabs.GRID;
    this._mounted = new Map();
    this._pageViews = [];
    this._listeners = new Map();
  }

  current() {
    return this._current;
  }

  async start() {
    this.render();
    const wanted = this._savedTab();
    if (wanted && this._page(wanted)) await this.show(wanted);
  }

  render() {
    if (this._current !== DashboardTabs.GRID && !this._page(this._current)) this._showGrid();
    else this._paint();
  }

  async show(tabId, params = null) {
    if (tabId === DashboardTabs.GRID) return this._showGrid();
    const page = this._page(tabId);
    if (!page) return false;
    this._current = tabId;
    this._paint();
    await this._ensureMounted(page);
    this._paint();
    this._remember(tabId);
    for (const cb of this._listeners.get(tabId) || []) DashboardTabs._safely(() => cb(params));
    return true;
  }

  onShown(pageId, cb) {
    if (!this._listeners.has(pageId)) this._listeners.set(pageId, new Set());
    this._listeners.get(pageId).add(cb);
    return () => this._listeners.get(pageId).delete(cb);
  }

  hostFor(extensionId, pageId = null) {
    const nav = { showPage: (id, params) => this.show(`ext:${extensionId}:${id}`, params) };
    if (pageId) nav.onShown = (cb) => this.onShown(pageId, cb);
    return nav;
  }

  _showGrid() {
    this._current = DashboardTabs.GRID;
    this._paint();
    this._remember(DashboardTabs.GRID);
    this._onGrid();
    return true;
  }

  _page(pageId) {
    return this._catalog.pages().find((p) => p.pageId === pageId) || null;
  }

  _paint() {
    const pages = this._catalog.pages();
    const tabs = [{ pageId: DashboardTabs.GRID, title: DashboardTabs.GRID_TITLE }, ...pages]
      .map((tab) => ({ key: tab.pageId, pageId: tab.pageId, title: tab.title, active: tab.pageId === this._current }));
    this._chrome.set({
      tabs,
      tabsShown: pages.length > 0,
      onPage: this._current !== DashboardTabs.GRID,
      pageViews: this._pageViews.map((pageId) => ({ key: pageId, pageId, shown: pageId === this._current })),
    });
  }

  async _ensureMounted(page) {
    if (this._mounted.has(page.pageId)) return this._mounted.get(page.pageId);
    this._pageViews.push(page.pageId);
    this._paint();
    const mounting = ExtensionWidgetMount.mount(this._chrome.pageHost(page.pageId), page, this._api, this.hostFor(page.extensionId, page.pageId));
    this._mounted.set(page.pageId, mounting);
    return mounting;
  }

  _savedTab() {
    let saved = null;
    DashboardTabs._safely(() => { saved = this._win.sessionStorage ? this._win.sessionStorage.getItem(DashboardTabs.STORAGE_KEY) : null; });
    if (saved) return saved;
    const hash = (this._win.location && this._win.location.hash) || '';
    return hash ? decodeURIComponent(hash.replace(/^#/, '')) : null;
  }

  _remember(tabId) {
    DashboardTabs._safely(() => { if (this._win.sessionStorage) this._win.sessionStorage.setItem(DashboardTabs.STORAGE_KEY, tabId); });
  }

  static _safely(fn) {
    try { fn(); } catch (_) {}
  }
}
