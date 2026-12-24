import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import ShellHooks from './ShellHooks.js';
import UiParts from '../../../llm-server/ui/js/templates/UiParts.js';

export default class TelemetryPanel {
  static STATUS_CHANNEL = 'core.telemetry.getStatus';

  static MARKUP = '<div class="about-hero">'
    + '<span class="luma-dot" res-style="devMode ? \'ok\' : \'\'"></span>'
    + '<h3 class="about-name" res="buildName"></h3>'
    + '<span class="luma-badge" res-display="devMode">Debug build</span></div>'
    + '<p class="gs-group-desc" res-display="devMode">Running a local development build. The lumabyte.com check-in is disabled for this session.</p>'
    + '<section class="gs-subsection"><div class="gs-body">'
    + '<div class="gs-row"><div class="gs-row-text"><span class="gs-row-label">Anonymous check-in</span>'
    + '<span class="gs-row-help" res="checkIn"></span></div>'
    + '<button type="button" class="luma-btn ghost" data-gs-goto="privacy">Change in Privacy &amp; permissions</button></div>'
    + '<div class="gs-row"><div class="gs-row-text"><span class="gs-row-label">First-run setup</span>'
    + '<span class="gs-row-help">Walk through the setup wizard again. Settings closes first.</span></div>'
    + UiParts.button({ label: 'Re-run setup', on: 'rerunSetup', id: 'licRerunSetupBtn' }) + '</div>'
    + '</div></section>';

  constructor(container, hooks) {
    this._container = container;
    this._hooks = hooks;
    this._view = null;
  }

  static checkInText(status) {
    const devMode = !!status.developerMode;
    if (status.allowed && !devMode) return 'On';
    if (devMode) return 'Off (development build)';
    return status.optOut ? 'Off (your choice)' : 'Off';
  }

  async load() {
    if (!this._container || !window.ipcBridge) return;
    const status = (await window.ipcBridge.invoke(TelemetryPanel.STATUS_CHANNEL)) || {};
    this._mount();
    this._view.set(TelemetryPanel._state(status)).flush();
  }

  static _state(status) {
    const devMode = !!status.developerMode;
    return { devMode, buildName: devMode ? 'Developer mode' : 'Community (Free)', checkIn: TelemetryPanel.checkInText(status) };
  }

  _mount() {
    if (this._view) return;
    this._view = new ResonantView({
      markup: TelemetryPanel.MARKUP,
      state: { devMode: false, buildName: '', checkIn: '' },
      handlers: { rerunSetup: () => this._rerunSetup() },
    }).mount(this._container);
  }

  _rerunSetup() {
    ShellHooks.hideSettingsModal();
    this._hooks.rerunSetupWizard();
  }
}
