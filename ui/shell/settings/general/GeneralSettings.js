import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import BoundSave from './BoundSave.js';
import RestartNotes from './RestartNotes.js';
import TelemetrySwitch from './TelemetrySwitch.js';
import PromptApiSwitch from './PromptApiSwitch.js';
import CliShimSwitch from './CliShimSwitch.js';
import TerminalSettingsRows from './TerminalSettingsRows.js';
import FilesAgentSwitch from './FilesAgentSwitch.js';
import AdblockFilterRows from './AdblockFilterRows.js';
import IdeInstallerList from './IdeInstallerList.js';
import LlmServerSettings from './LlmServerSettings.js';
import ApiPortSetting from './ApiPortSetting.js';
import EndpointToolsPanel from './EndpointToolsPanel.js';
import GuideViewer from './GuideViewer.js';
import FoldGroups from './FoldGroups.js';

export default class GeneralSettings {
  static API_DOCS_URL = 'https://lumabyte.com/apis';
  static DNS_DEFAULT = 'default';

  static SECTIONS = { startup: 'gsSecStartup', protection: 'gsSecProtection', apiServer: 'gsSecApiServer', guides: 'gsSecGuides' };

  constructor({ feedback, settings, tabActions }) {
    this._feedback = feedback;
    this._settings = settings;
    this._tabActions = tabActions;
    this._hosts = GeneralSettings._hosts();
  }

  install() {
    if (!this._hosts.apiServer) return false;
    this._buildParts();
    this._buildViews();
    document.addEventListener('settings:open', () => this.load());
    document.addEventListener('settings:login-launch-changed', () => this._loadStartup());
    for (const part of [this._telemetry, this._promptApi, this._cliShim, this._terminal, this._filesAgent, this._jetbrains, this._vscode, this._windhawk, this._llm, this._endpoints]) part.install();
    this._mountViews();
    new FoldGroups().install();
    return true;
  }

  async load() {
    this._cliShim.load();
    this._terminal.load();
    this._filesAgent.load();
    this._jetbrains.load();
    this._vscode.load();
    this._windhawk.load();
    try {
      await this._port.load();
      this._views.apiServer.set({
        apiEnabled: !!(await window.electronAPI.getApiEnabled()),
        mcpEnabled: !!(await window.electronAPI.getMcpEnabled()),
      });
      await this._loadStartup();
      this._telemetry.load();
      this._promptApi.load();
      await this._loadDns();
      try { this._views.protection.state.adblocker = !!(await window.ipcBridge.invoke('core.adblocker.getEnabled')); } catch (e) {}
      await this._adblockFilters.load();
      await this._llm.load();
      this._restartNotes.hideAll();
      await this._endpoints.load();
    } catch (e) {
      console.error('Failed to load general settings:', e);
    }
  }

  static _hosts() {
    const hosts = {};
    for (const [name, id] of Object.entries(GeneralSettings.SECTIONS)) hosts[name] = document.getElementById(id);
    return hosts;
  }

  _buildParts() {
    const feedback = this._feedback;
    this._restartNotes = new RestartNotes({ feedback });
    this._port = new ApiPortSetting({ feedback, restartNotes: this._restartNotes });
    this._telemetry = new TelemetrySwitch({ feedback });
    this._promptApi = new PromptApiSwitch({ feedback });
    this._cliShim = new CliShimSwitch({ feedback });
    this._terminal = new TerminalSettingsRows({ feedback });
    this._filesAgent = new FilesAgentSwitch({ feedback });
    this._adblockFilters = new AdblockFilterRows({ feedback });
    this._jetbrains = new IdeInstallerList({ feedback, config: IdeInstallerList.JETBRAINS });
    this._vscode = new IdeInstallerList({ feedback, config: IdeInstallerList.VSCODE });
    this._windhawk = new IdeInstallerList({ feedback, config: IdeInstallerList.WINDHAWK });
    this._llm = new LlmServerSettings({ feedback });
    this._endpoints = new EndpointToolsPanel({ feedback, settings: this._settings });
    this._guides = new GuideViewer({ feedback });
  }

  _buildViews() {
    const api = window.electronAPI;
    const invoke = (channel) => (value) => window.ipcBridge.invoke(channel, value);
    this._views = {
      startup: new ResonantView({
        state: { runOnStartup: false, startHidden: true, restoreTabs: false },
        handlers: {
          saveRunOnStartup: (_item, event) => this._saveSwitch('startup', 'runOnStartup', (v) => api.setRunOnStartup(v), event.target),
          saveStartHidden: (_item, event) => this._saveSwitch('startup', 'startHidden', invoke('core.settings.setStartHidden'), event.target),
          saveRestoreTabs: (_item, event) => this._saveSwitch('startup', 'restoreTabs', invoke('core.settings.setRestoreTabs'), event.target),
        },
      }),
      protection: new ResonantView({
        state: { adblocker: false, dns: GeneralSettings.DNS_DEFAULT, ...AdblockFilterRows.STATE },
        templates: AdblockFilterRows.TEMPLATES,
        handlers: {
          ...this._adblockFilters.handlers(),
          saveAdblocker: (_item, event) => this._saveSwitch('protection', 'adblocker', invoke('core.adblocker.setEnabled'), event.target),
          saveDns: (_item, event) => this._saveDns(event.target),
        },
      }),
      apiServer: new ResonantView({
        state: { ...ApiPortSetting.STATE, ...RestartNotes.STATE, apiEnabled: true, mcpEnabled: true },
        handlers: {
          ...this._port.handlers(),
          ...this._restartNotes.handlers(),
          saveApiEnabled: (_item, event) => this._saveSwitch('apiServer', 'apiEnabled', (v) => api.setApiEnabled(v), event.target,
            () => this._restartNotes.show('apiRestart')),
          saveMcpEnabled: (_item, event) => this._saveSwitch('apiServer', 'mcpEnabled', (v) => api.setMcpEnabled(v), event.target,
            () => this._restartNotes.show('mcpRestart')),
          exportMcpConfig: () => this._exportMcpConfig(),
        },
      }),
      guides: new ResonantView({
        state: {},
        handlers: {
          openApiGuide: () => this._openApiGuide(),
          openExtGuide: () => this._guides.show('extensions'),
        },
      }),
    };
  }

  _mountViews() {
    for (const [name, view] of Object.entries(this._views)) {
      if (this._hosts[name]) view.mount(this._hosts[name]);
    }
    this._port.attach(this._views.apiServer);
    this._adblockFilters.attach(this._views.protection);
    this._restartNotes.attach(this._views.apiServer);
  }

  _saveSwitch(viewName, name, write, control, saved = null) {
    const state = this._views[viewName].state;
    const value = state[name];
    return BoundSave.save({ write: () => write(value), revert: () => { state[name] = !value; }, control, feedback: this._feedback, saved });
  }

  _openApiGuide() {
    this._tabActions.create(GeneralSettings.API_DOCS_URL, { activate: true });
    this._settings.hideQuietly();
  }

  async _loadStartup() {
    const startup = this._views.startup;
    try {
      const st = await window.ipcBridge.invoke('core.settings.getStartupConfig');
      startup.set({ runOnStartup: !!(st && st.openAtLogin), startHidden: !st || st.startHidden !== false, restoreTabs: !!(st && st.restoreTabs) });
    } catch (_) {
      startup.state.runOnStartup = !!(await window.electronAPI.getRunOnStartup());
    }
  }

  async _loadDns() {
    if (!window.electronAPI.getDnsProvider) return;
    try { this._views.protection.state.dns = (await window.electronAPI.getDnsProvider()) || GeneralSettings.DNS_DEFAULT; } catch (e) {}
  }

  async _saveDns(control) {
    const state = this._views.protection.state;
    const result = await window.electronAPI.setDnsProvider(state.dns);
    if (result && result.success) { this._feedback.markSaved(control, true); return; }
    this._feedback.markSaved(control, false, (result && result.error) || 'Could not change the DNS provider');
    try { state.dns = (await window.electronAPI.getDnsProvider()) || GeneralSettings.DNS_DEFAULT; } catch (e) { state.dns = GeneralSettings.DNS_DEFAULT; }
  }

  async _exportMcpConfig() {
    const result = await window.electronAPI.exportMcpConfig();
    if (result.success) this._feedback.toast(`MCP config exported to ${result.filePath}`, 'ok');
    else if (result && !result.canceled) this._feedback.toast(result.error || 'Export failed', 'bad');
  }
}
