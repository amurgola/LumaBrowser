import SetupQuestions from '../setup/SetupQuestions.js';
import SpeedSimulator from '../setup/SpeedSimulator.js';
import WizardPanes from './WizardPanes.js';

export default class GuidedSteps {
  static SAMPLE_CHARS = { short: 28, medium: 90, long: 220 };

  static SPEED_INFO = 'Bigger, more capable models run slower on most machines. Pick the <b>slowest</b> speed you '
    + 'could still comfortably work with.';

  static CONTEXT_INFO = 'Context is how much of the conversation the model can “remember” at once. Longer context '
    + 'helps with big documents but uses more memory and can reduce accuracy.';

  static welcome(w) {
    w.showPane(WizardPanes.questions('welcome', {
      title: 'Set up a local model',
      lead: 'Everything runs locally. This takes one model download (a few GB) and a couple of minutes.',
      groups: [WizardPanes.cardGroup('door', [
        WizardPanes.choice('auto', 'Automatic setup', 'We detect your hardware, pick the best model, and set everything up. '
          + 'One question, zero knobs.', () => { w.state.mode = 'auto'; w.state.auto.view = 'question'; w.render(); }),
        WizardPanes.choice('guided', 'Guided setup', 'Answer a few quick questions about use case, speed, and memory, then '
          + 'approve the pick (or browse HuggingFace).', () => w.startGuided()),
      ])],
    }));
  }

  static useCase(w) {
    w.showPane(WizardPanes.questions('useCase', {
      groups: [GuidedSteps.useCaseGroup(w.state.answers.useCase, (value) => GuidedSteps._answer(w, 'useCase', value))],
    }));
  }

  static speed(w) {
    w.showPane(WizardPanes.questions('speed', {
      info: GuidedSteps.SPEED_INFO,
      groups: [GuidedSteps.speedGroup(w.state.answers.tkPref, (value) => GuidedSteps._answer(w, 'tkPref', value))],
    }));
  }

  static context(w) {
    w.showPane(WizardPanes.questions('context', {
      info: GuidedSteps.CONTEXT_INFO,
      groups: [GuidedSteps.contextGroup(w.state.answers.ctxPref, (value) => GuidedSteps._answer(w, 'ctxPref', value))],
    }));
  }

  static useCaseGroup(current, pick, opts) {
    return GuidedSteps._cards('useCase', current, pick, () => '', opts);
  }

  static speedGroup(current, pick, opts) {
    const columns = SetupQuestions.QUESTIONS.tkPref.options.slice().reverse()
      .map((option) => ({ value: option.value, head: `${option.title} · ${option.desc}` }));
    return WizardPanes.speedGroup('tkPref', columns, current, pick, opts);
  }

  static contextGroup(current, pick, opts) {
    return GuidedSteps._cards('ctxPref', current, pick, (value) => `${SpeedSimulator.LOREM.slice(0, GuidedSteps.SAMPLE_CHARS[value] || 90)}…`, opts);
  }

  static _cards(question, current, pick, sampleOf, opts) {
    const options = SetupQuestions.QUESTIONS[question].options;
    return WizardPanes.cardGroup(question, options.map((option) => WizardPanes.choice(option.value, option.title, option.desc,
      () => pick(option.value), { selected: current === option.value, sample: sampleOf(option.value) })), opts);
  }

  static _answer(w, question, value) {
    w.state.answers[question] = value;
    w.answered();
  }
}
