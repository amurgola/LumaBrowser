import ExistingLibraryView from '../../../../llm-server/ui/js/setup/ExistingLibraryView.js';
import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';

export default class ImageAskPane {
  static SCAN_CHANNEL = 'core.imageServer.scanExistingLibraries';

  static LIMIT = 8;

  static EXISTING = { noun: 'image model', withArch: true, moreText: 'Link the rest later from the LLM tab\'s Image section.' };

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
  }

  pane() {
    const I = this._w.state.image;
    return WizardPanes.questions('imageAsk', {
      groups: [WizardPanes.cardGroup('imageChoice', [
        WizardPanes.choice('install', 'Set it up', 'Install the best image runtime for your hardware and download the best '
          + 'curated model that fits your GPU. Takes a few minutes.', () => this._recommend(null), { badge: 'Recommended for creators' }),
        WizardPanes.choice('skip', 'Skip for now', 'Continue without image generation. You can enable it any time from the '
          + 'LLM tab → Image section.', () => this._skip(), { selected: I.skipped, badge: 'No download' }),
      ])],
    });
  }

  async fill() {
    const I = this._w.state.image;
    if (!I.existing) {
      let r;
      try { r = await window.ipcBridge.invoke(ImageAskPane.SCAN_CHANNEL); } catch (e) { r = { success: false, error: e.message }; }
      I.existing = (r && r.success) ? { models: r.models || [], sources: r.sources || {} } : { models: [], sources: {} };
    }
    const pane = this._step.livePane('imageAsk');
    const view = ExistingLibraryView.view(I.existing, { limit: ImageAskPane.LIMIT });
    if (!pane || !view.models.length) return;
    pane.existing = [WizardPanes.existing(view, (picked) => this._recommend(picked), ImageAskPane.EXISTING)];
    pane.groups[0].label = 'Or start fresh';
  }

  _skip() {
    Object.assign(this._w.state.image, { skipped: true, resolved: true, done: false });
    this._step.render();
    this._w.renderFooter();
  }

  _recommend(found) {
    Object.assign(this._w.state.image, { found, skipped: false, resolved: false, rec: null, error: null, view: 'recommend' });
    this._step.render();
    this._w.renderFooter();
  }
}
