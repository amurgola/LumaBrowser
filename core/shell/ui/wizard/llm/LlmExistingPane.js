import ExistingLibraryView from '../../../../llm-server/ui/js/setup/ExistingLibraryView.js';
import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';

export default class LlmExistingPane {
  static SCAN_CHANNEL = 'core.llmServer.scanExistingLibraries';

  static LIMIT = 12;

  static SCANNING = 'Looking for models from LM Studio, Ollama and the Hugging Face cache…';

  static NONE_FOUND = 'No LM Studio, Ollama or Hugging Face cache library was found on this machine. Pick a model to '
    + 'download, or point your models folder at your library later in Setup.';

  static EXISTING = { noun: 'model', withArch: false, moreText: 'Point your models folder at that library in Setup to use them all.' };

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
    this._scanning = false;
  }

  pane() {
    const L = this._w.state.llm.local;
    if (!L.existing) {
      this._scan();
      return WizardPanes.questions('llmScanning', { callout: LlmExistingPane.SCANNING });
    }
    const view = ExistingLibraryView.view(L.existing, { limit: LlmExistingPane.LIMIT });
    const rescan = WizardPanes.action('rescan', 'Rescan', () => this._rescan(), { tone: 'link' });
    if (!view.models.length) {
      return WizardPanes.questions('llmNoLibrary', {
        callout: LlmExistingPane.NONE_FOUND,
        actions: [WizardPanes.action('download', 'Pick a model to download', () => this._download(), { tone: 'primary' }), rescan],
      });
    }
    return WizardPanes.questions('llmExisting', {
      existing: [WizardPanes.existing(view, (picked) => this._step.runner.runImport(picked), LlmExistingPane.EXISTING)],
      actions: [WizardPanes.action('download', 'Download a model from the catalog instead', () => this._download()), rescan],
    });
  }

  async _scan() {
    if (this._scanning) return;
    this._scanning = true;
    const L = this._w.state.llm.local;
    let r;
    try { r = await window.ipcBridge.invoke(LlmExistingPane.SCAN_CHANNEL); } catch (e) { r = { success: false, error: e.message }; }
    this._scanning = false;
    if (this._w.state.llm.mode !== 'local' || L.view !== 'existing') return;
    L.existing = (r && r.success) ? { models: r.models || [], sources: r.sources || {} } : { models: [], sources: {} };
    if (this._w.currentStepId() === 'llm') this._step.render();
  }

  _download() {
    const L = this._w.state.llm.local;
    L.view = 'questions';
    L.rec = null;
    this._step.render();
  }

  _rescan() {
    this._w.state.llm.local.existing = null;
    this._step.render();
  }
}
