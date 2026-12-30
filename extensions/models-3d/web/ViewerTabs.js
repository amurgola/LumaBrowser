class ViewerTabs {
  static PAGE_PATH = '/api/ext/models-3d/viewer/';
  static API_OFF = 'The 3D viewer is served by the local API, which is switched off (Settings > API & MCP).';
  static TAB_TITLE = '3D viewer';

  constructor({ browser, gatewayInfo }) {
    this._browser = browser;
    this._gatewayInfo = gatewayInfo;
  }

  urlOf(modelId = null) {
    if (!this._gatewayInfo.baseUrl) throw new Error(ViewerTabs.API_OFF);
    const base = String(this._gatewayInfo.baseUrl).replace('//localhost', '//127.0.0.1').replace(/\/+$/, '');
    return `${base}${ViewerTabs.PAGE_PATH}${modelId ? `?model=${encodeURIComponent(modelId)}` : ''}`;
  }

  async open(modelId = null, title = ViewerTabs.TAB_TITLE) {
    const url = this.urlOf(modelId);
    const tabs = this._tabs();
    const existing = tabs ? tabs.getAllTabs().find((tab) => tab.url === url) : null;
    const tabId = existing ? this._show(tabs, existing.id) : await this._create(url, title);
    return { tabId, url };
  }

  _show(tabs, tabId) {
    if (typeof tabs.showTab === 'function') tabs.showTab(tabId); else tabs.switchToTab(tabId);
    return tabId;
  }

  async _create(url, title) {
    const created = await this._browser.createTab(url, { activate: true, title });
    const tab = created && (created.tab || created);
    return tab && tab.id != null ? tab.id : null;
  }

  _tabs() {
    const manager = typeof this._browser.getTabManager === 'function' ? this._browser.getTabManager() : null;
    return (manager && manager.tabViewManager) || null;
  }
}

module.exports = ViewerTabs;
