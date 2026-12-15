import SlotModelOptions from '../../../core/llm-server/ui/js/models/SlotModelOptions.js';

export default class RunnerModelPicker {
  static SLOT_ID = 'ext-test-harness.runner';

  static initialState() {
    return { modelOptions: SlotModelOptions.options([], null), runnerModel: '' };
  }

  constructor(view) {
    this._view = view;
  }

  async populate() {
    const api = window.llmSlotAPI;
    if (!this._view || !api) return;
    this._show([], null);
    try {
      const [models, slotConfig] = await Promise.all([
        api.getAllAvailableModels(),
        api.getSlotConfig(RunnerModelPicker.SLOT_ID),
      ]);
      this._show(models, slotConfig);
    } catch (err) {
      console.error('test-harness: failed to populate models:', err);
    }
  }

  async save() {
    const api = window.llmSlotAPI;
    if (!this._view || !api) return;
    const picked = SlotModelOptions.parse(this._view.state.runnerModel);
    try {
      if (picked) await api.setSlotConfig(RunnerModelPicker.SLOT_ID, picked.provider, picked.model);
      else await api.clearSlotConfig(RunnerModelPicker.SLOT_ID);
    } catch (err) {
      console.error('test-harness: failed to save model slot:', err);
    }
  }

  _show(models, slotConfig) {
    const modelOptions = SlotModelOptions.options(models, slotConfig);
    this._view.set({ modelOptions, runnerModel: SlotModelOptions.selected(modelOptions, slotConfig) }).flush();
  }
}
