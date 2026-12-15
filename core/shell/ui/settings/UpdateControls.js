import Dialogs from '../../../llm-server/ui/js/dialogs/Dialogs.js';
import BoundSave from '../../../../ui/shell/settings/general/BoundSave.js';

export default class UpdateControls {
  static INSTALL_CHANNEL = 'core.app.installUpdate';

  static BUSY_STATES = ['checking', 'downloading', 'available'];

  static INITIAL_STATE = {
    autoCheck: false, checkBusy: false, updateShown: false, updateText: '', updateDot: '',
    progressShown: false, progress: 0, installShown: false,
  };

  constructor(hooks) {
    this._hooks = hooks;
    this._view = null;
  }

  static describe(state, detail) {
    switch (state) {
      case 'checking': return UpdateControls._line('Checking for updates...', 'busy');
      case 'up-to-date': return UpdateControls._line('You are on the latest version.', 'ok');
      case 'available': return UpdateControls._line(detail ? `Update v${detail} found. Downloading...` : 'Update found. Downloading...', 'busy');
      case 'downloading': {
        const pct = detail && typeof detail.percent === 'number' ? detail.percent : 0;
        return { ...UpdateControls._line(`Downloading update: ${pct}%`, 'busy'), progress: pct };
      }
      case 'downloaded': return { ...UpdateControls._line(detail ? `Version ${detail} is ready to install.` : 'The update is ready to install.', 'ok'), install: true };
      case 'error': return UpdateControls._line(detail ? `Update check failed: ${detail}` : 'Update check failed. Try again later.', 'bad');
      case 'docker': return UpdateControls._line('Updates are managed via the container image.', '');
      default: return UpdateControls._line(detail || '', '');
    }
  }

  static _line(text, dot) {
    return { text, dot, progress: null, install: false };
  }

  handlers() {
    const api = () => window.electronAPI || {};
    return {
      autoCheckChanged: (_item, event) => this._saveAutoCheck(api(), event.target),
      checkNow: () => this._checkNow(api()),
      installUpdate: () => this._install(),
    };
  }

  async wire(view) {
    const api = window.electronAPI;
    this._view = view;
    if (!api) return;
    try {
      if (api.getAutoCheckUpdates) this._view.set({ autoCheck: !!(await api.getAutoCheckUpdates()) }).flush();
    } catch {}
    if (api.onUpdateStatus) api.onUpdateStatus((payload) => this._onStatus(payload));
  }

  _onStatus(payload) {
    const state = payload && payload.status;
    if (state) this.setState(state, payload.detail);
  }

  setState(state, detail) {
    if (!this._view) return;
    const line = UpdateControls.describe(state, detail);
    this._view.set({
      updateShown: state !== 'idle',
      updateText: line.text,
      updateDot: line.dot,
      progressShown: line.progress !== null,
      progress: line.progress === null ? this._view.state.progress : line.progress,
      installShown: line.install,
      checkBusy: UpdateControls.BUSY_STATES.includes(state),
    }).flush();
  }

  _saveAutoCheck(api, control) {
    if (!api.setAutoCheckUpdates) return null;
    const value = this._view.state.autoCheck === true;
    return BoundSave.save({
      write: () => api.setAutoCheckUpdates(value),
      revert: () => { this._view.state.autoCheck = !value; },
      control,
      feedback: this._hooks,
    });
  }

  async _checkNow(api) {
    if (!api.checkForUpdates) return;
    this.setState('checking');
    const res = await api.checkForUpdates();
    if (res && res.ok === false) {
      this.setState(res.reason === 'docker' ? 'docker' : 'error', res.reason === 'docker' ? '' : (res.reason || ''));
    }
  }

  async _install() {
    const ok = await Dialogs.confirm('Restart LumaBrowser now to install the update?', { okLabel: 'Restart and install' });
    if (!ok) return;
    try {
      const r = await window.ipcBridge.invoke(UpdateControls.INSTALL_CHANNEL);
      if (r && r.ok === false) this.setState('error', r.reason || 'Could not start the installer');
    } catch (e) { this.setState('error', e.message); }
  }
}
