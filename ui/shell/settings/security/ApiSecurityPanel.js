import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SettingsListTemplates from '../SettingsListTemplates.js';
import ApiKeysList from './ApiKeysList.js';

export default class ApiSecurityPanel {
  static REMOVE_ADDRESS = 'removeAddress';

  static WHITELIST_ROW = '<div class="gs-item-card gs-item-row">'
    + '<code class="gs-item-code" res-prop="ip"></code>'
    + '<span class="gs-item-slot" res-prop="actions" res-use="settingsAction"></span>'
    + '</div>';

  constructor({ feedback }) {
    this._feedback = feedback;
    this.state = { networkMode: 'system', ipWhitelist: [], requireApiKey: false, apiKeys: [] };
  }

  install() {
    this._api = window.electronAPI && window.electronAPI.apiSecurity;
    const host = document.getElementById('gsSecApiSecurity');
    if (!this._api || !host || !document.getElementById('settingsBtn')) return;
    this._keys = new ApiKeysList({ api: this._api, feedback: this._feedback });
    this._view = this._buildView().mount(host);
    this._keys.attach(this._view);
    this._wire();
  }

  async load() {
    try {
      const cfg = await this._api.get();
      if (cfg) Object.assign(this.state, ApiSecurityPanel.normalise(cfg));
      this._applyAll();
    } catch (e) {
      console.error('Failed to load API security config:', e);
    }
  }

  static normalise(cfg) {
    return {
      networkMode: cfg.networkMode || 'system',
      ipWhitelist: Array.isArray(cfg.ipWhitelist) ? cfg.ipWhitelist : [],
      requireApiKey: !!cfg.requireApiKey,
      apiKeys: Array.isArray(cfg.apiKeys) ? cfg.apiKeys : [],
    };
  }

  _buildView() {
    return new ResonantView({
      templates: {
        ...SettingsListTemplates.TEMPLATES,
        ...ApiKeysList.TEMPLATES,
        whitelistRow: ApiSecurityPanel.WHITELIST_ROW,
        noWhitelist: SettingsListTemplates.empty('No IPs added yet.'),
      },
      state: {
        ...ApiKeysList.STATE,
        networkMode: 'system',
        modeChoice: 'system',
        requireApiKey: false,
        requireKeyChoice: false,
        whitelist: [],
        whitelistDraft: '',
        whitelistError: '',
      },
      handlers: {
        ...this._keys.handlers(),
        pickMode: (_, event) => this._onModeChange(event.target),
        addWhitelist: () => this._addWhitelistEntry(),
        whitelistKey: (_, event) => this._onWhitelistKey(event),
        action: (entry) => this._act(entry),
        requireKey: (_, event) => this._onRequireKeyChange(event.target),
      },
    });
  }

  _wire() {
    document.addEventListener('settings:open', () => {
      this._keys.hideReveal();
      this._view.set({ whitelistError: '' });
      this.load();
    });
    document.addEventListener('settings:close', () => this._keys.maskAll());
  }

  _applyAll() {
    this._view.set({
      networkMode: this.state.networkMode,
      modeChoice: this.state.networkMode,
      requireApiKey: this.state.requireApiKey,
      requireKeyChoice: this.state.requireApiKey,
    });
    this._renderWhitelist();
    this._keys.render(this.state.apiKeys);
  }

  _renderWhitelist() {
    this._view.set({ whitelist: this.state.ipWhitelist.map((ip, index) => ApiSecurityPanel.whitelistRow(ip, index)) });
  }

  static whitelistRow(ip, index) {
    return { key: `${index}|${ip}`, ip, actions: [SettingsListTemplates.action(ApiSecurityPanel.REMOVE_ADDRESS, 'Delete', index)] };
  }

  _act(entry) {
    if (entry.id !== ApiSecurityPanel.REMOVE_ADDRESS) { this._keys.act(entry); return; }
    const next = this.state.ipWhitelist.filter((_, index) => index !== entry.target);
    this._saveWhitelist(next, 'Could not remove that address');
  }

  async _onModeChange(radio) {
    const mode = this._view.state.modeChoice;
    const group = radio.closest('#gsApiSecModeGroup') || radio;
    const result = await this._api.setNetworkMode(mode);
    if (result && result.success) {
      this.state.networkMode = mode;
      this._view.set({ networkMode: mode });
      this._feedback.markSaved(group, true);
    } else {
      this._feedback.markSaved(group, false, (result && result.error) || 'Could not set the network mode');
      this._view.set({ modeChoice: this.state.networkMode });
    }
  }

  _onWhitelistKey(event) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    this._addWhitelistEntry();
  }

  async _addWhitelistEntry() {
    const entry = (this._view.state.whitelistDraft || '').trim();
    if (!entry) return;
    const next = [...this.state.ipWhitelist, entry];
    if (await this._saveWhitelist(next, 'Could not add that address')) this._view.set({ whitelistDraft: '' });
  }

  async _saveWhitelist(next, failure) {
    const result = await this._api.setWhitelist(next);
    if (!(result && result.success)) {
      this._view.set({ whitelistError: (result && result.error) || failure });
      return false;
    }
    this.state.ipWhitelist = next;
    this._view.set({ whitelistError: '' });
    this._renderWhitelist();
    return true;
  }

  async _onRequireKeyChange(toggle) {
    const enabled = this._view.state.requireKeyChoice === true;
    const result = await this._api.setRequireApiKey(enabled);
    if (result && result.success) {
      this.state.requireApiKey = enabled;
      this._view.set({ requireApiKey: enabled });
      this._feedback.markSaved(toggle, true);
    } else {
      this._view.set({ requireKeyChoice: !enabled });
      this._feedback.markSaved(toggle, false, (result && result.error) || 'Could not change the API key requirement');
    }
  }
}
