import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import BoundSave from './BoundSave.js';

export default class FilesAgentSwitch {
  constructor({ feedback }) {
    this._feedback = feedback;
    this._host = document.getElementById('gsFilesAgentRow');
    this._view = new ResonantView({
      state: { agentAccess: false },
      handlers: { save: (_item, event) => this._save(event.target) },
    });
  }

  install() {
    if (this._host) this._view.mount(this._host);
  }

  async load() {
    if (!this._view.isMounted) return;
    try {
      const settings = await window.ipcBridge.invoke('core.files.settings');
      if (settings) this._view.set({ agentAccess: !!settings.agentAccess });
    } catch (_) {}
  }

  settled() {
    return this._view.settled();
  }

  _save(control) {
    const state = this._view.state;
    const on = state.agentAccess;
    return BoundSave.save({
      write: () => window.ipcBridge.invoke('core.files.setSettings', { agentAccess: on }),
      revert: () => { state.agentAccess = !on; },
      control,
      feedback: this._feedback,
    });
  }
}
