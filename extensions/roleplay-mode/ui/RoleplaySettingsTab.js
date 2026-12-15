import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class RoleplaySettingsTab {
  static EXTENSION_ID = 'roleplay-mode';

  static SECTION_ID = 'ext-rp-settings';

  static GET_CHANNEL = 'ext.roleplay-mode.getLabFlag';

  static SET_CHANNEL = 'ext.roleplay-mode.setLabFlag';

  constructor() {
    this._ipc = null;
    this._container = null;
    this._view = null;
  }

  async activate(context) {
    this._ipc = context.ipcBridge;
    this._container = context.containers && context.containers.settingsContainer;
    this._refreshOnOpen(context.slotManager);
    this._ensureView();
    await this._load();
  }

  _refreshOnOpen(slotManager) {
    if (!slotManager || typeof slotManager.setCallback !== 'function') return;
    slotManager.setCallback('settings-tab', RoleplaySettingsTab.EXTENSION_ID, 'onActivate', () => this._load());
  }

  _ensureView() {
    if (this._view) return true;
    const section = this._container
      ? this._container.querySelector('#' + RoleplaySettingsTab.SECTION_ID)
      : document.getElementById(RoleplaySettingsTab.SECTION_ID);
    if (!section) return false;
    this._view = new ResonantView({
      state: { labEnabled: false },
      handlers: { toggleLab: (_item, event) => this._save(!!(event && event.target && event.target.checked)) },
    }).mount(section);
    return true;
  }

  async _load() {
    if (!this._ensureView() || !this._ipc) return;
    try {
      const flag = await this._ipc.invoke(RoleplaySettingsTab.GET_CHANNEL);
      this._show(!!(flag && flag.enabled));
    } catch (_) {}
  }

  async _save(enabled) {
    try { await this._ipc.invoke(RoleplaySettingsTab.SET_CHANNEL, enabled); }
    catch (error) { console.error('roleplay: setLabFlag failed', error); }
    this._show(enabled);
  }

  _show(enabled) {
    this._view.set({ labEnabled: enabled }).flush();
  }
}
