import ByteFormatter from '../../../../llm-server/ui/js/format/ByteFormatter.js';
import ImageModelBudget from '../../../../llm-server/ui/js/setup/ImageModelBudget.js';
import ImageRuntimePicker from '../../../../llm-server/ui/js/setup/ImageRuntimePicker.js';
import ImageStep from '../../../../llm-server/ui/js/wizard/ImageStep.js';
import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';

export default class ImageRecommendPane {
  static RESOLVING = 'Reading your hardware & choosing an image model…';

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
    this._resolving = false;
  }

  pane() {
    const I = this._w.state.image;
    if (!I.rec) {
      this._resolve();
      return WizardPanes.questions('imageResolving', { callout: ImageRecommendPane.RESOLVING });
    }
    const actions = [
      WizardPanes.action('go', I.found ? 'Link & set up' : 'Download & set up', () => this._step.runner.run(), { tone: 'primary' }),
      WizardPanes.action('back', 'Back', () => this._back()),
    ];
    return I.found
      ? ImageRecommendPane._foundPane(I.rec, I.found, actions)
      : ImageStep.offerPane(I.rec.runtime, I.rec.model, actions, { head: 'Recommended image setup' });
  }

  _back() {
    this._w.state.image.view = 'ask';
    this._step.render();
    this._w.renderFooter();
  }

  async _resolve() {
    if (this._resolving) return;
    this._resolving = true;
    let view = null;
    let catalog = [];
    let failure = null;
    try {
      const rv = await window.ipcBridge.invoke('core.imageServer.getRuntimesView');
      view = (rv && rv.view) || null;
      const cat = await window.ipcBridge.invoke('core.imageServer.modelCatalog');
      catalog = (cat && cat.models) || [];
    } catch (e) {
      failure = 'Image server is not available on this build: ' + ((e && e.message) || e);
    }
    if (!failure && this._stillRecommending() && (!view || (catalog.length === 0 && !this._w.state.image.found))) {
      failure = 'Couldn’t load the image catalog. You can set this up later from the Image tab.';
    }
    if (!failure && this._stillRecommending()) failure = await this._pick(view, catalog);
    this._resolving = false;
    if (!this._stillRecommending()) return;
    if (failure) Object.assign(this._w.state.image, { error: failure, view: 'error' });
    this._step.render();
  }

  async _pick(view, catalog) {
    const I = this._w.state.image;
    const runtime = ImageRuntimePicker.pick(view);
    const hw = await ImageRecommendPane._hardware();
    if (!runtime) return 'No compatible image runtime for this platform.';
    I.rec = { runtime, model: I.found ? null : (ImageModelBudget.pickImageModel(catalog, hw) || catalog[0]) };
    return null;
  }

  static async _hardware() {
    try {
      const hr = await window.ipcBridge.invoke('core.llmServer.getWizardHardware');
      return (hr && hr.success && hr.hardware) || null;
    } catch (_) { return null; }
  }

  _stillRecommending() {
    return this._w.currentStepId() === 'image' && this._w.state.image.view === 'recommend';
  }

  static _foundPane(rec, found, actions) {
    const runtimeName = rec.runtime.name || rec.runtime.id;
    return WizardPanes.rec('imageFound', {
      head: 'Your existing image model',
      name: found.name,
      metaLines: WizardPanes.lines([`${found.archLabel || ''} · ${ByteFormatter.gb(found.bytes)} · no model download · ${runtimeName}`]),
      why: `Linked from ${found.sourceLabel}. The file stays where it is and takes no extra disk space.`
        + (rec.runtime.installed ? '' : ' Only the image runtime is downloaded.'),
      warnings: ImageStep.hardwareWarnings(rec.runtime),
      actions,
    });
  }
}
