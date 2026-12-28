import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import ExtensionIpc from '../../ui-kit/ui/ExtensionIpc.js';
import OverflowMenu from '../../ui-kit/ui/OverflowMenu.js';
import AddressBarBadge from './AddressBarBadge.js';
import BuilderOpener from './BuilderOpener.js';
import PanelView from './PanelView.js';

export default class SiteExtensionsRenderer {
  static EXTENSION_ID = 'site-extensions';
  static BADGE_SLOT = 'url-bar-badge';
  static PANEL_SLOT = 'right-panel';
  static MENU_ACTION = 'ext-sext-create';
  static MENU_LABEL = 'Create site extension';
  static REFRESH_COALESCE_MS = 120;
  static EMPTY_OVERVIEW = Object.freeze({ site: null, stale: false, activeIds: [], here: [], others: [] });

  constructor() {
    this._active = false;
    this._reset();
  }

  async activate(context) {
    if (this._active) this.deactivate();
    this._active = true;
    this._ipc = context.ipcBridge;
    this._tabs = context.browserRenderer || null;
    this._slots = context.slotManager || null;
    this._invoke = ExtensionIpc.invoker(context.ipcBridge, SiteExtensionsRenderer.EXTENSION_ID);
    this._opener = new BuilderOpener(this._invoke);
    this._buildPanel(context.containers ? context.containers.panelContainer : null);
    this._buildBadge();
    this._listen();
    this._contributeTabMenu();
    await this.refresh();
  }

  deactivate() {
    if (this._refreshTimer) clearTimeout(this._refreshTimer);
    for (const off of this._unsubs) { try { off(); } catch (_) {} }
    OverflowMenu.close();
    if (this._slots) this._slots.unregister(SiteExtensionsRenderer.BADGE_SLOT, SiteExtensionsRenderer.EXTENSION_ID);
    this._reset();
    this._active = false;
  }

  async refresh() {
    if (!this._active) return;
    let overview = SiteExtensionsRenderer.EMPTY_OVERVIEW;
    try {
      overview = (await this._invoke('overview', this._activeTabId())) || overview;
    } catch (err) {
      console.error('site-extensions: overview failed:', err);
    }
    if (this._panel) this._panel.render(overview);
    if (this._badge) this._badge.update(overview);
  }

  contributeMenu({ tab, tabId, add }) {
    if (!tab || !/^https?:/i.test(tab.url || '')) return;
    add(SiteExtensionsRenderer.MENU_ACTION, SiteExtensionsRenderer.MENU_LABEL, () => this._opener.start({ tabId }));
  }

  _reset() {
    this._ipc = null;
    this._tabs = null;
    this._slots = null;
    this._invoke = null;
    this._opener = null;
    this._panel = null;
    this._badge = null;
    this._refreshTimer = null;
    this._unsubs = [];
  }

  _buildPanel(root) {
    if (!root) return;
    this._panel = new PanelView(root, {
      create: () => this._opener.start({ tabId: this._activeTabId() }),
      reload: () => this._reloadActiveTab(),
      setEnabled: (id, enabled) => this._call('setEnabled', id, enabled),
      openMenu: (anchor, row) => OverflowMenu.open(anchor, this._menuItems(row)),
    });
  }

  _buildBadge() {
    const host = this._slots ? this._slots.register(SiteExtensionsRenderer.BADGE_SLOT, SiteExtensionsRenderer.EXTENSION_ID, '') : null;
    if (host) this._badge = new AddressBarBadge(host, () => this._slots.togglePanel(SiteExtensionsRenderer.PANEL_SLOT, SiteExtensionsRenderer.EXTENSION_ID));
  }

  _menuItems(row) {
    return [
      { label: 'Edit code', onClick: () => this._editCode(row) },
      { label: 'Change in chat', onClick: () => this._opener.start({ extensionId: row.id, tabId: this._activeTabId() }) },
      { sep: true },
      { label: 'Delete', danger: true, onClick: () => this._remove(row) },
    ];
  }

  async _editCode(row) {
    let result;
    try {
      result = await this._invoke('openCode', { extensionId: row.id, tabId: this._activeTabId() });
    } catch (err) {
      result = { success: false, error: err && err.message ? err.message : String(err) };
    }
    if (!result || !result.success) await Dialogs.alert(`Could not open the code editor: ${(result && result.error) || 'unknown error'}`);
  }

  async _remove(row) {
    const ok = await Dialogs.confirm(`Delete the site extension "${row.name}"?`, { okLabel: 'Delete', danger: true });
    if (ok) await this._call('remove', row.id);
  }

  async _call(channel, ...args) {
    try {
      const result = await this._invoke(channel, ...args);
      if (result && result.success === false) this._refreshSoon();
    } catch (err) {
      console.error(`site-extensions: ${channel} failed:`, err);
      this._refreshSoon();
    }
  }

  _reloadActiveTab() {
    const tabId = this._activeTabId();
    if (tabId != null && window.tabAPI && typeof window.tabAPI.reload === 'function') window.tabAPI.reload(tabId);
  }

  _listen() {
    const prefix = `ext.${SiteExtensionsRenderer.EXTENSION_ID}`;
    if (this._ipc && typeof this._ipc.on === 'function') {
      this._unsubs.push(this._ipc.on(`${prefix}.changed`, () => this._refreshSoon()));
      this._unsubs.push(this._ipc.on(`${prefix}.page`, (payload) => this._onPage(payload)));
      this._unsubs.push(this._ipc.on(`${prefix}.openBuilder`, (result) => this._opener.show(result)));
    }
    if (this._tabs && typeof this._tabs.onActiveTabChanged === 'function') {
      this._unsubs.push(this._tabs.onActiveTabChanged(() => this._refreshSoon()));
    }
  }

  _onPage(payload) {
    if (payload && payload.tabId === this._activeTabId()) this._refreshSoon();
  }

  _refreshSoon() {
    if (this._refreshTimer) clearTimeout(this._refreshTimer);
    this._refreshTimer = setTimeout(() => {
      this._refreshTimer = null;
      this.refresh();
    }, SiteExtensionsRenderer.REFRESH_COALESCE_MS);
  }

  _contributeTabMenu() {
    if (typeof window.registerTabMenuContributor !== 'function') return;
    this._unsubs.push(window.registerTabMenuContributor((ctx) => this.contributeMenu(ctx)));
  }

  _activeTabId() {
    return this._tabs && typeof this._tabs.getActiveTabId === 'function' ? this._tabs.getActiveTabId() : null;
  }
}
