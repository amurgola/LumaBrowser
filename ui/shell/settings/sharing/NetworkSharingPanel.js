import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SharingFirewall from './SharingFirewall.js';
import SharingWebTools from './SharingWebTools.js';
import SharingTokensList from './SharingTokensList.js';
import SharingUsersList from './SharingUsersList.js';
import SharingPeersList from './SharingPeersList.js';

export default class NetworkSharingPanel {
  static SHARE_FLAGS = {
    shareLocalLlm: 'gsShareLocalLlm', shareRemoteLlms: 'gsShareRemoteLlms',
    shareImageGen: 'gsShareImageGen', shareImageEdit: 'gsShareImageEdit', shareVideoGen: 'gsShareVideoGen',
    shareGpus: 'gsShareGpus', shareAgents: 'gsShareAgents', shareVoice: 'gsShareVoice',
    shareNotifications: 'gsShareNotifications', shareDashboard: 'gsShareDashboard',
    shareConversations: 'gsShareConversations',
  };

  static HOSTS = ['gsShareHead', 'gsShareEnableRow', 'gsShareHostRows', 'gsShareCallersRow', 'gsShareUsageRow', 'gsShareFlagsRow'];

  static TYPED = { instanceName: 'gsShareName', webPort: 'gsShareWebPort', webPublicUrl: 'gsSharePublicUrl' };

  constructor({ feedback, renderProviders }) {
    this._feedback = feedback;
    this._renderProviders = renderProviders;
    this._views = [];
  }

  install() {
    this._api = window.sharingAPI;
    if (!this._api || !document.getElementById('settingsBtn') || !document.getElementById('gsShareEnabled')) return;
    this._mountViews();
    this._buildParts();
    this._installParts();
    document.addEventListener('settings:open', () => this._onSettingsOpen());
  }

  async loadHost() {
    try { this.applyHostConfig(await this._api.getHostConfig()); } catch (e) { console.error('sharing host load failed:', e); }
  }

  applyHostConfig(cfg) {
    if (!cfg) return;
    this._setShare(NetworkSharingPanel.shareFrom(cfg));
    this._webTools.render(cfg);
    this._tokens.render(cfg.tokens || []);
    this._users.render(cfg);
  }

  static summary(cfg) {
    const bits = [];
    if (cfg.enabled) bits.push(cfg.hasPin ? 'Sharing on' : 'Sharing on, no PIN');
    else bits.push('Off');
    if (cfg.webRunning) bits.push(`web on :${cfg.webPort}`);
    const paired = (cfg.tokens || []).filter((t) => !t.revoked).length;
    if (paired) bits.push(`${paired} paired`);
    return bits.join(', ');
  }

  static tlsHint(cfg) {
    if (!cfg.tlsRunning || !cfg.tlsFingerprint) return 'Starts once the sharing host is enabled above.';
    return `Port ${cfg.tlsPort}. Certificate SHA-256: ${cfg.tlsFingerprint}`;
  }

  static webHint(cfg) {
    if (cfg.webRunning) return [`Live: open http://<this PC's IP>:${cfg.webPort} on another device`, 'var(--good)'];
    if (cfg.webEnabled && !cfg.enabled) return ['Starts once the sharing host is enabled above.', 'var(--text-muted)'];
    return ['', null];
  }

  static shareFrom(cfg) {
    const [webUrlText, color] = NetworkSharingPanel.webHint(cfg);
    const share = {
      summary: NetworkSharingPanel.summary(cfg),
      enabled: !!cfg.enabled,
      instanceName: cfg.instanceName || '',
      hasPin: !!cfg.hasPin,
      bindMode: cfg.bindMode || 'lan',
      usageLevel: cfg.usageLevel || 'counts',
      webEnabled: !!cfg.webEnabled,
      webPort: cfg.webPort || 80,
      webPublicUrl: cfg.webPublicUrl || '',
      webUrlText,
      webUrlStyle: color ? `color: ${color}` : null,
      tlsInfo: NetworkSharingPanel.tlsHint(cfg),
    };
    for (const flag of Object.keys(NetworkSharingPanel.SHARE_FLAGS)) share[flag] = cfg[flag] !== false;
    return share;
  }

  _mountViews() {
    const start = { ...NetworkSharingPanel.shareFrom({}), summary: '', pin: '', webUrlStyle: null };
    for (const id of NetworkSharingPanel.HOSTS) {
      const host = document.getElementById(id);
      if (!host) continue;
      const pane = {};
      pane.view = new ResonantView({ state: { share: { ...start } }, handlers: this._handlers(() => pane.view.state.share) }).mount(host);
      this._views.push(pane.view);
    }
  }

  _handlers(share) {
    const handlers = {
      setEnabled: (_, event) => this._saveSwitch(event.target, 'enabled', share().enabled, (v) => this._api.setHostEnabled(v), 'Could not enable sharing.'),
      setWebEnabled: (_, event) => this._saveSwitch(event.target, 'webEnabled', share().webEnabled, (v) => this._api.setWebEnabled(v), 'Could not start the web backend.'),
      saveName: (_, event) => this._saveName(event.target, share().instanceName),
      saveWebPort: (_, event) => this._saveField(event.target, () => this._api.setWebPort(parseInt(share().webPort, 10)), 'Invalid port.'),
      savePublicUrl: (_, event) => this._saveField(event.target, () => this._api.setWebPublicUrl(share().webPublicUrl), 'Invalid URL.'),
      setPin: () => this._setPin(share().pin),
      clearPin: () => this._clearPin(),
      setBindMode: (_, event) => this._saveChoice(event.target, () => this._api.setBindMode(share().bindMode)),
      setUsageLevel: (_, event) => this._saveChoice(event.target, () => this._api.setUsageLevel(share().usageLevel)),
    };
    for (const flag of Object.keys(NetworkSharingPanel.SHARE_FLAGS)) handlers[flag] = (_, event) => this._saveFlag(flag, share()[flag], event.target);
    return handlers;
  }

  _buildParts() {
    const sharingApi = this._api;
    this._firewall = new SharingFirewall({ sharingApi });
    this._webTools = new SharingWebTools({ sharingApi, feedback: this._feedback });
    this._tokens = new SharingTokensList({ sharingApi, reload: () => this.loadHost() });
    this._users = new SharingUsersList({ sharingApi, reload: () => this.loadHost(), visibleToolGroups: (groups) => this._webTools.visibleToolGroups(groups) });
    this._peers = new SharingPeersList({ sharingApi, renderProviders: this._renderProviders });
  }

  _installParts() {
    this._firewall.install();
    this._webTools.install();
    this._tokens.install();
    this._users.install();
    this._peers.install();
  }

  async _onSettingsOpen() {
    await this._webTools.refreshGloballyDisabled();
    this._users.forgetCatalog();
    this.loadHost();
    this._peers.load();
    try { this._api.startDiscovery(); } catch (_) {}
  }

  _setShare(values) {
    const typing = Object.keys(NetworkSharingPanel.TYPED)
      .filter((name) => document.activeElement && document.activeElement.id === NetworkSharingPanel.TYPED[name]);
    for (const view of this._views) {
      const share = view.state.share;
      for (const [name, value] of Object.entries(values)) if (!typing.includes(name)) share[name] = value;
    }
  }

  async _saveSwitch(box, name, on, write, failure) {
    this._setShare({ [name]: on });
    const r = await write(on);
    if (r && r.success === false) {
      this._setShare({ [name]: false });
      this._feedback.markSaved(box, false, r.error || failure);
    } else {
      this._feedback.markSaved(box, true);
    }
    if (r && r.config) this.applyHostConfig(r.config);
  }

  async _saveField(input, write, failure) {
    const r = await write();
    if (r && r.success === false) this._feedback.markSaved(input, false, r.error || failure);
    else this._feedback.markSaved(input, true);
    if (r && r.config) this.applyHostConfig(r.config);
  }

  async _saveFlag(flag, on, box) {
    try {
      const r = await this._api.setShareFlag(flag, on);
      this._feedback.markSaved(box, !(r && r.success === false), r && r.error);
    } catch (e) {
      this._setShare({ [flag]: !on });
      this._feedback.markSaved(box, false, e.message);
    }
  }

  _saveName(input, name) {
    this._api.setInstanceName(name)
      .then((r) => {
        if (r && r.config) this.applyHostConfig(r.config);
        this._feedback.markSaved(input, !(r && r.success === false), r && r.error);
      })
      .catch((e) => this._feedback.markSaved(input, false, e.message));
  }

  async _setPin(pin) {
    const pinInput = document.getElementById('gsSharePin');
    const r = await this._api.setPin((pin || '').trim());
    if (r && r.success) {
      this._setShare({ pin: '' });
      this.applyHostConfig(r.config);
      this._feedback.markSaved(pinInput, true);
    } else {
      this._feedback.markSaved(pinInput, false, (r && r.error) || 'Enter 6 to 8 digits.');
    }
  }

  async _clearPin() {
    const r = await this._api.clearPin();
    if (r && r.config) this.applyHostConfig(r.config);
    this._feedback.markSaved(document.getElementById('gsSharePin'), true);
  }

  async _saveChoice(radio, save) {
    if (!radio.checked) return;
    try {
      const r = await save();
      this._feedback.markSaved(radio, !(r && r.success === false), r && r.error);
    } catch (e) { this._feedback.markSaved(radio, false, e.message); }
  }
}
