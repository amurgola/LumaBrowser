import TaskRowText from './TaskRowText.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SlotModelOptions from '../../../core/llm-server/ui/js/models/SlotModelOptions.js';

export default class TimedTasksSettingsPage {
  static EXTENSION_ID = 'timed-tasks';

  static NAVIGATOR_SLOT = 'ai-chat.navigator';

  constructor(root, panelContainer) {
    this._panel = panelContainer;
    this._view = root ? TimedTasksSettingsPage._mountView(root, () => this._openPanel()) : null;
  }

  renderSummary(tasks) {
    this._show({ summaryText: TaskRowText.settingsSummary(tasks) });
  }

  async loadModelLabel() {
    if (!this._view || !window.llmSlotAPI) return;
    try {
      const cfg = await window.llmSlotAPI.getSlotConfig(TimedTasksSettingsPage.NAVIGATOR_SLOT);
      this._show({ modelLabel: cfg && cfg.model ? await TimedTasksSettingsPage._modelLabel(cfg) : 'App default (active provider)' });
    } catch (_) {
      this._show({ modelLabel: 'Unavailable' });
    }
  }

  static _mountView(root, openPanel) {
    return new ResonantView({
      state: { summaryText: '', modelLabel: 'Checking...' },
      handlers: { openPanel },
    }).mount(root.querySelector('#ext-tt-settings') || root).flush();
  }

  _show(values) {
    if (this._view) this._view.set(values).flush();
  }

  static async _modelLabel(cfg) {
    try {
      return SlotModelOptions.labelFor(await window.llmSlotAPI.getAllAvailableModels(), cfg);
    } catch (_) {
      return cfg.model;
    }
  }

  _openPanel() {
    const modal = document.getElementById('settingsModal');
    if (modal) modal.classList.remove('active');
    const toolbarBtn = document.querySelector(`.toolbar-btn[data-extension-id="${TimedTasksSettingsPage.EXTENSION_ID}"]`);
    const alreadyOpen = this._panel && !this._panel.classList.contains('ext-hidden');
    if (toolbarBtn && !alreadyOpen) toolbarBtn.click();
  }
}
