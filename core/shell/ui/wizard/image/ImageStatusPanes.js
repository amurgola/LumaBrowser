import ImageStep from '../../../../llm-server/ui/js/wizard/ImageStep.js';
import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';
import WizardApis from '../WizardApis.js';

export default class ImageStatusPanes {
  static CONTINUE_LINE = 'Image generation is available via the LLM tab\'s Image section and any feature that calls into it. '
    + 'Click Continue to finish setup.';

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
  }

  progress() {
    return WizardPanes.progress({
      actions: [WizardPanes.action('cancel', 'Cancel', () => {
        this._w.state.image.canceled = true;
        WizardApis.cancelDownload('imageServer');
        WizardPanes.busyAction(this._step.livePane('progress'), 'cancel', 'Canceling…');
      }, { cls: 'wz-cancel' })],
    });
  }

  done() {
    const I = this._w.state.image;
    return ImageStep.donePane(I.rec, I.found, { lines: [{ text: ImageStatusPanes.CONTINUE_LINE }] });
  }

  error() {
    return WizardPanes.error('imageError', {
      message: this._w.state.image.error || 'Image setup failed.',
      actions: [
        WizardPanes.action('retry', 'Try again', () => this._retry(), { tone: 'primary' }),
        WizardPanes.action('skip', 'Skip this step', () => this._skip()),
      ],
    });
  }

  _retry() {
    const I = this._w.state.image;
    Object.assign(I, { view: I.rec ? 'recommend' : 'ask', error: null, canceled: false });
    this._repaint();
  }

  _skip() {
    Object.assign(this._w.state.image, { skipped: true, resolved: true, view: 'ask', error: null });
    this._repaint();
  }

  _repaint() {
    this._step.render();
    this._w.renderFooter();
  }
}
