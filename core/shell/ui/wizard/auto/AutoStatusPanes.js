import AutoResultViews from '../../../../llm-server/ui/js/wizard/AutoResultViews.js';
import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';
import PlanText from '../PlanText.js';
import WizardApis from '../WizardApis.js';

export default class AutoStatusPanes {
  static CONTINUE_LINE = 'Click Continue, then Finish setup, and you will land right in the chat.';

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
  }

  progress() {
    return WizardPanes.progress({
      actions: [WizardPanes.action('cancel', 'Cancel', () => this._cancel(), { cls: 'wz-cancel' })],
    });
  }

  _cancel() {
    this._w.state.auto.canceled = true;
    WizardApis.cancelDownload('llmServer');
    WizardApis.cancelDownload('imageServer');
    WizardPanes.busyAction(this._step.livePane('progress'), 'cancel', 'Canceling…');
  }

  done() {
    return AutoResultViews.donePane(this._w.state.auto, { lines: [{ text: AutoStatusPanes.CONTINUE_LINE }] });
  }

  error() {
    const A = this._w.state.auto;
    const sys = A.sysdeps;
    const actions = [
      WizardPanes.action('retry', sys ? 'Check again' : 'Fix and retry', () => this._retry(), { tone: 'primary' }),
      WizardPanes.action('smaller', 'Choose a smaller setup', () => this._smaller()),
    ];
    if (A.plan && A.plan.image) actions.push(WizardPanes.action('noImages', 'Chat without images', () => this._withoutImages()));
    return WizardPanes.error('autoError', {
      message: A.error || 'Automatic setup failed.',
      hint: sys ? '' : PlanText.failureHint(A.error, A.failedStep),
      sysdeps: sys,
      onCopy: (pane) => AutoResultViews.copy(pane),
      actions,
    });
  }

  _retry() {
    const A = this._w.state.auto;
    const failed = A.failedStep;
    AutoStatusPanes._clearFailure(A);
    this._step.runner.run({ resumeFrom: (failed === 'image' || failed === 'music') ? failed : null });
  }

  _smaller() {
    const s = this._w.state;
    s.flow = 'guided';
    if (!s.workflow || s.workflow === 'chat' || s.workflow === 'create') this._w.applyWorkflow(s.persona === 'create' ? 'create' : 'chat');
    s.llm.mode = 'local';
    s.llm.local.view = 'questions';
    s.llm.local.rec = null;
    this._w.jumpTo('llm');
  }

  _withoutImages() {
    const A = this._w.state.auto;
    A.wantImage = false;
    A.wantMusic = false;
    if (A.plan) { A.plan.image = null; A.plan.music = null; }
    AutoStatusPanes._clearFailure(A);
    this._step.runner.run();
  }

  static _clearFailure(A) {
    A.error = null;
    A.canceled = false;
    A.sysdeps = null;
    A.failedStep = null;
  }
}
