import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';
import WizardApis from '../WizardApis.js';
import WizardState from '../WizardState.js';

export default class LlmLocalStatusPanes {
  static CONTINUE_LINE = 'The LLM tab is now available with a built-in chat, and AI-powered features are wired to it. '
    + 'Click Continue to finish setup.';

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
  }

  progress() {
    return WizardPanes.progress({
      actions: [WizardPanes.action('cancel', 'Cancel', () => {
        this._w.state.llm.local.canceled = true;
        WizardApis.cancelDownload('llmServer');
        WizardPanes.busyAction(this._step.livePane('progress'), 'cancel', 'Canceling…');
      }, { cls: 'wz-cancel' })],
    });
  }

  done() {
    const L = this._w.state.llm.local;
    const adopted = this._w.state.persona === 'switch' && !!L.existing;
    return WizardPanes.done('llmDone', {
      title: 'Local AI is ready',
      text: `${L.modelName || 'Your local model'} is ${adopted ? 'linked' : 'downloaded'} and running.`,
      lines: [{ text: LlmLocalStatusPanes.CONTINUE_LINE }],
    });
  }

  error() {
    return WizardPanes.error('llmError', {
      message: this._w.state.llm.local.error || 'Setup failed.',
      actions: [
        WizardPanes.action('retry', 'Try again', () => this._retry(), { tone: 'primary' }),
        WizardPanes.action('remote', 'Use a hosted API instead', () => this._toRemote()),
      ],
    });
  }

  _retry() {
    const L = this._w.state.llm.local;
    L.view = (this._w.state.persona === 'switch' && L.existing && !L.rec) ? 'existing' : (L.rec ? 'recommend' : 'questions');
    L.error = null;
    this._step.render();
  }

  _toRemote() {
    const llm = this._w.state.llm;
    llm.mode = 'remote';
    llm.type = 'anthropic';
    llm.endpoint = WizardState.ANTHROPIC_ENDPOINT;
    this._step.render();
    this._w.renderFooter();
  }
}
