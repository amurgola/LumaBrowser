import SiteSetupIslandSurface from './SiteSetupIslandSurface.js';

export default class SiteSetupIsland {
  static LAYER = 'setup';
  static TOP_GAP = 0;
  static MIN_PAGE_WIDTH = 360;
  static MIN_PAGE_HEIGHT = 200;

  static MAIN_ACTIONS = { 'setup-start': 'start', 'setup-dismiss': 'dismiss', 'setup-stop': 'stop', 'setup-continue': 'continue', 'setup-close': 'close' };

  constructor({ store, bounds, contributors = null }) {
    this._store = store;
    this._bounds = bounds;
    this._contributors = contributors;
    this._states = new Map();
    this._expanded = new Set();
  }

  get size() {
    return this._states.size;
  }

  install() {
    const api = window.siteSetupAPI;
    if (!api) return;
    api.onState((p) => this._onState(p));
    if (this._contributors) this._contributors.register((menu) => this._contributeMenuItem(menu));
    this.sync();
  }

  onTabSwitched() {
    this.render();
    return this.sync();
  }

  async sync() {
    const tabId = this._store.activeTabId;
    if (tabId == null || !window.siteSetupAPI) return;
    const state = await window.siteSetupAPI.state(tabId);
    this._onState({ tabId, state: state && state.phase ? state : null });
  }

  current() {
    const state = this._states.get(this._store.activeTabId) || null;
    return state && !(state.phase === 'offer' && state.dismissed) ? state : null;
  }

  render() {
    const overlay = window.chromeOverlayAPI;
    if (!overlay) return;
    const state = this.current();
    const page = state ? this._pageRect() : null;
    if (!state || !page) { overlay.hide(SiteSetupIsland.LAYER); return; }
    const view = SiteSetupIslandSurface.build(state, this._expanded.has(state.tabId), page.height - SiteSetupIsland.TOP_GAP);
    overlay.show({ id: SiteSetupIsland.LAYER, surface: view.surface, focusable: view.focusable, ...SiteSetupIsland._placement(page, view) });
  }

  handleAction(payload) {
    const state = this.current();
    if (!state || !payload) return;
    const tabId = state.tabId;
    if (payload.action === 'setup-open') this._expanded.add(tabId);
    else if (payload.action === 'setup-collapse') this._expanded.delete(tabId);
    else if (payload.action === 'setup-retry') this._retry(tabId);
    else if (payload.action === 'setup-submit') this._submit(tabId, payload.value);
    else if (SiteSetupIsland.MAIN_ACTIONS[payload.action]) this._act(tabId, SiteSetupIsland.MAIN_ACTIONS[payload.action]);
    this.render();
  }

  async restore(tabId) {
    this._expanded.add(tabId);
    await this._act(tabId, 'restore');
    this.render();
  }

  _onState(p) {
    if (!p || p.tabId == null) return;
    if (p.state) this._states.set(p.tabId, p.state);
    else this._states.delete(p.tabId);
    if (!p.state || p.state.phase !== 'offer') this._expanded.delete(p.tabId);
    if (p.tabId === this._store.activeTabId) this.render();
  }

  async _retry(tabId) {
    await this._act(tabId, 'close');
    if (this._states.has(tabId)) this._expanded.add(tabId);
    this.render();
  }

  _act(tabId, action) {
    return window.siteSetupAPI ? window.siteSetupAPI.act(tabId, action) : Promise.resolve(null);
  }

  _submit(tabId, text) {
    if (window.siteSetupAPI && String(text || '').trim()) window.siteSetupAPI.act(tabId, 'submit', String(text));
  }

  _contributeMenuItem({ tabId, add }) {
    const state = this._states.get(tabId);
    if (state && state.phase === 'offer' && state.dismissed) add('site-setup-restore', state.label, () => this.restore(tabId));
  }

  _pageRect() {
    const rect = this._bounds.computeBounds();
    const fits = rect && rect.width >= SiteSetupIsland.MIN_PAGE_WIDTH && rect.height >= SiteSetupIsland.MIN_PAGE_HEIGHT;
    return fits ? rect : null;
  }

  static _placement(page, view) {
    const width = Math.min(view.width, page.width - 16);
    return {
      x: Math.round(page.x + (page.width - width) / 2),
      y: Math.round(page.y + SiteSetupIsland.TOP_GAP),
      width,
      estHeight: view.estHeight,
      maxHeight: Math.min(view.maxHeight, page.height - SiteSetupIsland.TOP_GAP),
    };
  }
}
