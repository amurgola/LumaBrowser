import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import BoundSave from './BoundSave.js';

export default class TerminalSettingsRows {
  constructor({ feedback }) {
    this._feedback = feedback;
    this._profileHost = document.getElementById('gsTerminalProfileRow');
    this._agentHost = document.getElementById('gsTerminalAgentRow');
    this._profileView = new ResonantView({
      state: { profile: '', profiles: [] },
      handlers: { saveProfile: (_item, event) => this._saveProfile(event.target) },
    });
    this._agentView = new ResonantView({
      state: { agentAccess: false },
      handlers: { saveAgentAccess: (_item, event) => this._saveAgentAccess(event.target) },
    });
  }

  install() {
    if (!this._profileHost || !this._agentHost) return;
    this._profileView.mount(this._profileHost);
    this._agentView.mount(this._agentHost);
  }

  async load() {
    if (!this._agentView.isMounted) return;
    try {
      const [settings, profiles] = await Promise.all([
        window.ipcBridge.invoke('core.terminal.settings'),
        window.ipcBridge.invoke('core.terminal.profiles'),
      ]);
      if (!settings) return;
      this._agentView.set({ agentAccess: !!settings.agentAccess });
      this._profileView.set(TerminalSettingsRows.profileChoices(profiles || [], settings.defaultProfile));
    } catch (_) {}
  }

  static profileChoices(profiles, chosen) {
    const shells = profiles.filter((profile) => profile.kind === 'shell').map((profile) => ({ value: profile.id, label: profile.label }));
    return { profiles: shells, profile: chosen || (shells[0] ? shells[0].value : '') };
  }

  async _saveProfile(control) {
    const result = await this._save({ defaultProfile: this._profileView.state.profile }).catch((e) => ({ success: false, error: e.message }));
    const ok = !!result && result.success !== false;
    this._feedback.markSaved(control, ok, ok ? undefined : 'Could not save this setting');
  }

  _saveAgentAccess(control) {
    const state = this._agentView.state;
    const on = state.agentAccess;
    return BoundSave.save({
      write: () => this._save({ agentAccess: on }),
      revert: () => { state.agentAccess = !on; },
      control,
      feedback: this._feedback,
    });
  }

  _save(patch) {
    return window.ipcBridge.invoke('core.terminal.setSettings', patch);
  }
}
