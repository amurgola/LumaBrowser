import SetupQuestions from '../../../../llm-server/ui/js/setup/SetupQuestions.js';
import GuidedSteps from '../../../../llm-server/ui/js/wizard/GuidedSteps.js';
import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';

export default class LlmQuestionsPane {
  static INTRO = 'Everything runs locally. Your conversations never leave this device. Setup is one model download (a '
    + 'few GB) and a couple of minutes.';

  static SPEED_HELP = 'Each pane types in real time at that speed. Pick the slowest you\'d still be comfortable waiting '
    + 'on. Faster picks favor speed, slower picks unlock more capable models.';

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
  }

  pane() {
    const a = this._w.state.llm.local.answers;
    const Q = SetupQuestions.QUESTIONS;
    const groups = [GuidedSteps.useCaseGroup(a.useCase, (v) => this._answer('useCase', v), { label: Q.useCase.label })];
    if (a.useCase) groups.push(GuidedSteps.speedGroup(a.tkPref, (v) => this._answer('tkPref', v), { label: Q.tkPref.label, help: LlmQuestionsPane.SPEED_HELP }));
    if (a.useCase && a.tkPref) groups.push(GuidedSteps.contextGroup(a.ctxPref, (v) => this._answer('ctxPref', v), { label: Q.ctxPref.label }));
    const ready = !!(a.useCase && a.tkPref && a.ctxPref);
    return WizardPanes.questions('llmQuestions', {
      callout: LlmQuestionsPane.INTRO,
      groups,
      actions: ready ? [WizardPanes.action('recommend', 'See recommendation', () => this._recommend(), { tone: 'primary' })] : [],
    });
  }

  _answer(question, value) {
    this._w.state.llm.local.answers[question] = value;
    this._step.render();
  }

  _recommend() {
    const L = this._w.state.llm.local;
    L.view = 'recommend';
    L.rec = null;
    this._step.render();
  }
}
