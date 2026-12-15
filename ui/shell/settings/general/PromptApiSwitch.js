import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SettingToggle from './SettingToggle.js';

export default class PromptApiSwitch {
  constructor({ feedback }) {
    this._feedback = feedback;
    this._host = document.getElementById('gsPromptApiRow');
    this._view = new ResonantView({
      state: { enabled: false },
      handlers: {
        save: SettingToggle.handler(() => this._view.state, 'enabled', (enabled) => window.electronAPI.setPromptApiEnabled(enabled), feedback, () => this.load()),
      },
    });
    if (this._host) this._view.mount(this._host);
  }

  install() {}

  async load() {
    const api = window.electronAPI;
    if (!this._view.isMounted || !api || !api.getPromptApiStatus) return;
    try {
      this.apply(await api.getPromptApiStatus());
    } catch (_) {}
  }

  apply(status) {
    if (!this._view.isMounted) return;
    this._view.state.enabled = !!(status && status.enabled);
    this._view.flush();
  }

}
