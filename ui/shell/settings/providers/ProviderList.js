import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import DefaultProviderControl from './DefaultProviderControl.js';
import ManagedProviderCard from './ManagedProviderCard.js';
import PeerProviderCard from './PeerProviderCard.js';
import EditableProviderCard from './EditableProviderCard.js';
import AddProviderForm from './AddProviderForm.js';

export default class ProviderList {
  static EMPTY_TEXT = 'No providers yet. Add one below.';

  static TEMPLATES = {
    providerCard: EditableProviderCard.TEMPLATE,
    'providerCard:openai': EditableProviderCard.TYPE_TEMPLATES.openai,
    'providerCard:anthropic': EditableProviderCard.TYPE_TEMPLATES.anthropic,
    'providerCard:managed': ManagedProviderCard.TEMPLATE,
    'providerCard:peer': PeerProviderCard.TEMPLATE,
    noProviders: UiParts.empty(ProviderList.EMPTY_TEXT, { plain: true }),
  };

  constructor({ log, feedback }) {
    this.configs = [];
    this._open = new Set();
    this._ctx = { list: this, log, feedback, pingChat: ProviderList.pingChatPanel };
    this._defaults = new DefaultProviderControl({ log, feedback, rerender: () => this.render(), pingChat: ProviderList.pingChatPanel });
    this._addForm = new AddProviderForm(this._ctx);
    this._view = new ResonantView({
      templates: ProviderList.TEMPLATES,
      state: { providers: [] },
      handlers: this._handlers(),
    });
  }

  install() {
    document.addEventListener('settings:open', () => { this.render(); });
    this._mount();
  }

  static pingChatPanel() {
    if (window.lumaAiChatPanel) window.lumaAiChatPanel.checkLlmAvailability();
  }

  save() {
    return window.ipcBridge.invoke('core.llm.saveProviderConfigs', this.configs);
  }

  async add(config) {
    this.configs.push(config);
    await this.save();
  }

  async remove(id) {
    this.configs = this.configs.filter((c) => c.id !== id);
    await this.save();
  }

  async render() {
    if (!window.ipcBridge) return;
    if (!this._mount()) return;
    const state = await this._loadState();
    this._defaults.render(document.getElementById('providerDefaults'), { configs: this.configs, activeKey: state.activeKey, imageCfg: state.imageCfg });
    this._view.set({ providers: this.configs.map((config) => this._row(config, state.peersById)) });
    this._view.flush();
  }

  _mount() {
    if (this._view.isMounted) return true;
    const section = document.getElementById('gsSecProviders');
    if (!section) return false;
    this._addForm.install();
    this._view.mount(section);
    return true;
  }

  static needsSetup(config) {
    return !config.managedByCore && !config.peerManaged && !EditableProviderCard.isConfigured(config);
  }

  _row(config, peersById) {
    const open = this._open.has(config.id || config.name) || ProviderList.needsSetup(config);
    if (config.managedByCore) return ManagedProviderCard.row(config, open);
    if (config.peerManaged) return PeerProviderCard.row(config, peersById[config.peerId] || null, open);
    return EditableProviderCard.row(config, open);
  }

  _configOf(row) {
    return this.configs.find((config) => (config.id || config.name) === row.id);
  }

  _handlers() {
    const withConfig = (act) => (row, event) => {
      const config = this._configOf(row);
      return config ? act(row, config, event) : undefined;
    };
    return {
      toggleCard: (row) => this._toggle(row),
      copyEndpoint: (row) => ManagedProviderCard.copy(row, 'endpoint'),
      copyModel: (row) => ManagedProviderCard.copy(row, 'model'),
      pickManagedModel: withConfig((row, config) => ManagedProviderCard.pickModel(config, row.selectedModel, this._ctx)),
      pickPeerModel: withConfig((row, config) => PeerProviderCard.pickModel(config, row.selectedModel, this._ctx)),
      refreshPeer: withConfig((row, config) => PeerProviderCard.refresh(config, row, this._ctx)),
      removePeer: withConfig((row, config) => PeerProviderCard.remove(config, this._ctx)),
      fetchModels: withConfig((row, config) => EditableProviderCard.fetchModels(row, config, this._ctx)),
      saveProvider: withConfig((row, config) => EditableProviderCard.save(row, config, this._ctx)),
      removeProvider: withConfig((row, config) => EditableProviderCard.remove(config, this._ctx)),
    };
  }

  _toggle(row) {
    row.open = !row.open;
    if (row.open) this._open.add(row.id); else this._open.delete(row.id);
  }

  async _loadState() {
    try { this.configs = await window.ipcBridge.invoke('core.llm.getProviderConfigs') || []; } catch { this.configs = []; }
    let activeKey = 'none';
    try { activeKey = (await window.electronAPI.getLlmProviderConfig())?.provider || 'none'; } catch {}
    let peersById = {};
    try {
      const peers = window.sharingAPI ? await window.sharingAPI.listPeers() : [];
      peersById = Object.fromEntries((peers || []).map((p) => [p.id, p]));
    } catch {}
    let imageCfg = null;
    try {
      const r = window.imageServersAPI ? await window.imageServersAPI.getServerConfigs() : null;
      if (r && r.success) imageCfg = r;
    } catch {}
    return { activeKey, peersById, imageCfg };
  }
}
