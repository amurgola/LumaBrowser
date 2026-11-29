import ExtensionWidgetMount from './ExtensionWidgetMount.js';

export default class DashboardTabs {
  static GRID = 'grid';
  static GRID_TITLE = 'Overview';
  static ON_PAGE_CLASS = 'db-on-page';
  static STORAGE_KEY = 'dashboard.tab';

  constructor({ doc, win, api, catalog, onGrid = () => {} }) {
    this._doc = doc;
    this._win = win;
    this._api = api;
    this._catalog = catalog;
    this._onGrid = onGrid;
    this._current = DashboardTabs.GRID;
    this._mounted = new Map();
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
    const strip = this._doc.getElementById('dbTabs');
    const pages = this._catalog.pages();
    strip.hidden = !pages.length;
    strip.innerHTML = '';
    for (const tab of [{ pageId: DashboardTabs.GRID, title: DashboardTabs.GRID_TITLE }, ...pages]) strip.appendChild(this._button(tab));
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
    for (const view of this._doc.querySelectorAll('#dbPages .db-page-view')) view.hidden = view.dataset.page !== tabId;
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

  _button(tab) {
    const button = this._doc.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.dataset.tab = tab.pageId;
    button.textContent = tab.title;
    button.addEventListener('click', () => { this.show(tab.pageId); });
    return button;
  }

  _paint() {
    const onPage = this._current !== DashboardTabs.GRID;
    this._doc.getElementById('dbRoot').classList.toggle(DashboardTabs.ON_PAGE_CLASS, onPage);
    this._doc.getElementById('dbPages').hidden = !onPage;
    for (const button of this._doc.querySelectorAll('#dbTabs button')) {
      const on = button.dataset.tab === this._current;
      button.classList.toggle('active', on);
      button.setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }

  async _ensureMounted(page) {
    if (this._mounted.has(page.pageId)) return this._mounted.get(page.pageId);
    const view = this._doc.createElement('div');
    view.className = 'db-page-view';
    view.dataset.page = page.pageId;
    this._doc.getElementById('dbPages').appendChild(view);
    const mounting = ExtensionWidgetMount.mount(view, page, this._api, this.hostFor(page.extensionId, page.pageId));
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
