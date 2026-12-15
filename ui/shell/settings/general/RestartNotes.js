import Dialogs from '../../../../core/llm-server/ui/js/dialogs/Dialogs.js';

export default class RestartNotes {
  static STATE = { portRestart: false, apiRestart: false, mcpRestart: false };

  constructor({ feedback }) {
    this._feedback = feedback;
    this._view = null;
  }

  handlers() {
    return { relaunch: () => this._relaunch() };
  }

  attach(view) {
    this._view = view;
  }

  hideAll() {
    this._view.set({ ...RestartNotes.STATE });
  }

  show(name) {
    this._view.state[name] = true;
  }

  async _relaunch() {
    const ok = await Dialogs.confirm('Restart LumaBrowser now? Open tabs are restored on relaunch.', { okLabel: 'Restart' });
    if (!ok) return;
    try { await window.ipcBridge.invoke('core.settings.relaunch'); }
    catch (e) { this._feedback.toast(`Could not restart: ${e.message}`, 'bad'); }
  }
}
