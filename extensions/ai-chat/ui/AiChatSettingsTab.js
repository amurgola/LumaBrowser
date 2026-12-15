import ConversationExport from './ConversationExport.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SlotModelOptions from '../../../core/llm-server/ui/js/models/SlotModelOptions.js';

export default class AiChatSettingsTab {
  static SLOT_ID = 'ai-chat.navigator';

  constructor({ container, ipc, getChatApi }) {
    this._container = container;
    this._ipc = ipc;
    this._getChatApi = getChatApi;
    this._view = null;
  }

  bind() {
    this._view = new ResonantView({
      state: { systemPrompt: '', slotRef: '', slotOptions: SlotModelOptions.options([], null) },
      handlers: {
        savePreferences: () => this.savePreferences(),
        saveModelSlot: () => this.saveModelSlot(),
        exportAll: () => this.exportAll(),
      },
    }).mount(this._container);
  }

  async load() {
    try {
      const prefs = await this._invoke('getPreferences');
      this._view.set({ systemPrompt: prefs.systemPrompt || '' });
      await this._populateModels();
    } catch (e) {
      console.error('ai-chat: failed to load settings:', e);
    }
  }

  async savePreferences() {
    try {
      await this._invoke('savePreferences', { systemPrompt: this._view.state.systemPrompt || '' });
    } catch (e) {
      console.error('ai-chat: failed to save settings:', e);
    }
  }

  async saveModelSlot() {
    const slots = window.llmSlotAPI;
    if (!slots) return;
    const picked = SlotModelOptions.parse(this._view.state.slotRef);
    try {
      if (picked) await slots.setSlotConfig(AiChatSettingsTab.SLOT_ID, picked.provider, picked.model);
      else await slots.clearSlotConfig(AiChatSettingsTab.SLOT_ID);
    } catch (e) {
      console.error('ai-chat: failed to save model slot:', e);
    }
  }

  async exportAll() {
    try {
      const api = this._getChatApi();
      if (!api) throw new Error('chat panel is not loaded');
      await ConversationExport.download(api);
    } catch (e) {
      console.error('ai-chat: export failed:', e);
    }
  }

  _invoke(channel, ...args) {
    return this._ipc.invoke(`ext.ai-chat.${channel}`, ...args);
  }

  async _populateModels() {
    const slots = window.llmSlotAPI;
    if (!slots) return;
    this._showSlot([], null);
    try {
      const [models, slotConfig] = await Promise.all([
        slots.getAllAvailableModels(),
        slots.getSlotConfig(AiChatSettingsTab.SLOT_ID),
      ]);
      this._showSlot(Array.isArray(models) ? models : [], slotConfig);
    } catch (e) {
      console.error('ai-chat: failed to populate models:', e);
    }
  }

  _showSlot(models, slotConfig) {
    const slotOptions = SlotModelOptions.options(models, slotConfig);
    this._view.set({ slotOptions, slotRef: SlotModelOptions.selected(slotOptions, slotConfig) }).flush();
  }
}
