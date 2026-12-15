import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SettingToggle from './SettingToggle.js';

export default class CliShimSwitch {
  constructor({ feedback }) {
    this._feedback = feedback;
    this._host = document.getElementById('gsCliShimRow');
    this._view = new ResonantView({
      state: { installed: false, locked: false, helpText: '' },
      handlers: {
        save: SettingToggle.handler(() => this._view.state, 'installed', (v) => this._write(v), feedback, () => this.load()),
      },
    });
    if (this._host) this._view.mount(this._host);
  }

  install() {}

  async load() {
    if (!this._view.isMounted) return;
    try {
      const s = await window.ipcBridge.invoke('core.settings.cliShim.status');
      if (!s || s.success === false) this._showUnavailable(s);
      else this._showStatus(s);
    } catch (_) {}
  }

  async _write(v) {
    this._view.set({ locked: true, helpText: v ? 'Installing the luma command…' : 'Removing the luma command…' });
    try {
      const r = await window.ipcBridge.invoke(v ? 'core.settings.cliShim.install' : 'core.settings.cliShim.uninstall');
      if (r && r.success !== false && v) this._feedback.toast(CliShimSwitch.installedMessage(r));
      return r;
    } finally { this._view.state.locked = false; }
  }

  static installedMessage(r) {
    return r.onPath ? 'luma is ready. Open a new terminal and type luma.' : `luma installed at ${r.shimPath}. ${r.note || ''}`.trim();
  }

  _showUnavailable(s) {
    this._view.set({ installed: false, locked: true, helpText: (s && s.error) || 'Not available in this build.' }).flush();
  }

  _showStatus(s) {
    this._view.set({
      installed: !!s.installed,
      locked: false,
      helpText: s.installed ? `${s.note ? `${s.note} ` : ''}Launcher: ${s.shimPath}` : '',
    }).flush();
  }

}
