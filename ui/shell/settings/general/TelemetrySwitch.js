import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SettingToggle from './SettingToggle.js';

export default class TelemetrySwitch {
  static HELP = 'A once-a-day version and platform ping to lumabyte.com. Nothing you browse or type is sent.';

  static DEV_HELP = 'Always off in a development build.';

  constructor({ feedback }) {
    this._feedback = feedback;
    this._host = document.getElementById('gsTelemetryRow');
    this._view = new ResonantView({
      state: { allowed: false, locked: false, help: TelemetrySwitch.HELP },
      handlers: {
        save: SettingToggle.handler(() => this._view.state, 'allowed', (allowed) => window.electronAPI.setTelemetryOptOut(!allowed), feedback, () => this.load()),
      },
    });
    if (this._host) this._view.mount(this._host);
  }

  install() {}

  async load() {
    const api = window.electronAPI;
    if (!this._view.isMounted || !api || !api.getTelemetryStatus) return;
    try {
      this.apply(await api.getTelemetryStatus());
    } catch (_) {}
  }

  apply(status) {
    if (!this._view.isMounted) return;
    this._view.set({
      allowed: !!status.allowed,
      locked: !!status.developerMode,
      help: status.developerMode ? TelemetrySwitch.DEV_HELP : TelemetrySwitch.HELP,
    }).flush();
  }

}
