import ImageAskPane from '../image/ImageAskPane.js';
import ImageRecommendPane from '../image/ImageRecommendPane.js';
import ImageRunner from '../image/ImageRunner.js';
import ImageStatusPanes from '../image/ImageStatusPanes.js';
import WizardStepView from './WizardStepView.js';

export default class ImageStep extends WizardStepView {
  static ID = 'image';

  static DESC = 'Generate images locally with <strong>stable-diffusion.cpp</strong>. Like the local LLM, this runs entirely '
    + 'on this machine: no cloud, no API keys. You can skip this and enable it later from the LLM tab\'s Image section.';

  constructor(wizard) {
    super(wizard);
    this.runner = new ImageRunner(wizard, this);
    this._ask = new ImageAskPane(wizard, this);
    this._recommend = new ImageRecommendPane(wizard, this);
    this._status = new ImageStatusPanes(wizard, this);
  }

  render() {
    const view = this._state.image.view;
    this._show({ title: 'Add local image generation?', desc: ImageStep.DESC, pane: this._pane(view) });
    if (view !== 'recommend' && view !== 'progress' && view !== 'done' && view !== 'error') this._ask.fill();
  }

  _pane(view) {
    if (view === 'recommend') return this._recommend.pane();
    if (view === 'progress') return this._status.progress();
    if (view === 'done') return this._status.done();
    if (view === 'error') return this._status.error();
    return this._ask.pane();
  }
}
