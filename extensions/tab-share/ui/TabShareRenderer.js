import ShareDialog from './ShareDialog.js';
import ShareText from './ShareText.js';
import TabShareFlags from './TabShareFlags.js';
import TabShareSettingsPage from './TabShareSettingsPage.js';
import TabShareStyles from './TabShareStyles.js';
import ExtensionIpc from '../../ui-kit/ui/ExtensionIpc.js';

export default class TabShareRenderer {
  static EXTENSION_ID = 'tab-share';

  constructor() {
    this._active = false;
    this.ipc = null;
    this.invoke = null;
    this.status = { available: false, reason: null, shares: [] };
    this._unsubs = [];
    this._unregisterMenu = null;
    this._settings = null;
    this.dialog = null;
  }

  async activate(context) {
    if (this._active) this.deactivate();
    this._active = true;
    this.ipc = context.ipcBridge;
    this.invoke = ExtensionIpc.invoker(context.ipcBridge, TabShareRenderer.EXTENSION_ID);
    TabShareStyles.ensure();
    this._listen();
    this._registerMenu();
    this._registerSettings(context);
    await this.refresh();
  }

  deactivate() {
    for (const off of this._unsubs) { try { off(); } catch (_) {} }
    this._unsubs = [];
    if (this._unregisterMenu) { try { this._unregisterMenu(); } catch (_) {} this._unregisterMenu = null; }
    this._closeDialog();
    TabShareFlags.clear();
    this._settings = null;
    this._active = false;
  }

  async refresh() {
    try { this.status = await this.invoke('status'); } catch (_) {}
    this._render();
  }

  shareForTab(tabId) {
    return (this.status.shares || []).find((share) => share.tabId === tabId) || null;
  }

  async stop(shareId) {
    try { await this.invoke('stop', shareId); } catch (_) {}
    await this.refresh();
  }

  openDialog(tabId, tab) {
    this._closeDialog();
    this.dialog = new ShareDialog(this, tabId, tab);
    this.dialog.open();
  }

  dialogClosed(dialog) {
    if (this.dialog === dialog) this.dialog = null;
  }

  _listen() {
    this._unsubs.push(this.ipc.on(`ext.${TabShareRenderer.EXTENSION_ID}.changed`, (payload) => this._onChanged(payload)));
    this._unsubs.push(this.ipc.on('tab:state', () => TabShareFlags.apply(this.status.shares)));
  }

  _registerMenu() {
    if (typeof window.registerTabMenuContributor !== 'function') return;
    this._unregisterMenu = window.registerTabMenuContributor((ctx) => this._contributeMenu(ctx));
  }

  _registerSettings(context) {
    if (context.slotManager && context.slotManager.setCallback) {
      context.slotManager.setCallback('settings-tab', TabShareRenderer.EXTENSION_ID, 'onActivate', () => this.refresh());
    }
    const container = context.containers && context.containers.settingsContainer;
    this._settings = new TabShareSettingsPage(this, container || null);
  }

  _onChanged(payload) {
    if (payload && payload.status) this.status = payload.status;
    this._render();
  }

  _render() {
    TabShareFlags.apply(this.status.shares);
    if (this._settings) this._settings.render();
    if (this.dialog) this.dialog.update();
  }

  async _contributeMenu({ tab, tabId, add }) {
    await this.refresh();
    const share = this.shareForTab(tabId);
    if (share) {
      const checkLabel = share.viewers ? `${share.viewers} watching` : ShareText.mode(share.mode);
      add('ext-ts-manage', 'Sharing tab', () => this.openDialog(tabId, tab), { check: true, checkLabel });
      add('ext-ts-stop', 'Stop sharing tab', () => this.stop(share.id));
    } else if (this.status.available) {
      add('ext-ts-share', 'Share tab', () => this.openDialog(tabId, tab));
    }
  }

  _closeDialog() {
    if (this.dialog) this.dialog.close();
  }
}
