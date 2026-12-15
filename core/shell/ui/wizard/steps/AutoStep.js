import AutoPlanPane from '../auto/AutoPlanPane.js';
import AutoQuestionPanes from '../auto/AutoQuestionPanes.js';
import AutoRunner from '../auto/AutoRunner.js';
import AutoStatusPanes from '../auto/AutoStatusPanes.js';
import WizardStepView from './WizardStepView.js';

export default class AutoStep extends WizardStepView {
  static ID = 'auto';

  static TITLES = {
    question: 'Do you also want image generation?',
    'question-music': 'Do you also want music generation?',
    plan: 'Your setup',
    progress: 'Setting everything up',
    done: 'All set',
  };

  static ERROR_TITLE = 'Something went wrong';

  constructor(wizard) {
    super(wizard);
    this.runner = new AutoRunner(wizard, this);
    this._questions = new AutoQuestionPanes(wizard, this);
    this._plan = new AutoPlanPane(wizard, this);
    this._status = new AutoStatusPanes(wizard, this);
  }

  render() {
    const view = this._state.auto.view;
    this._show({ title: AutoStep.TITLES[view] || AutoStep.ERROR_TITLE, pane: this._pane(view) });
    if (view === 'plan') this._plan.fill();
  }

  _pane(view) {
    if (view === 'question-music') return this._questions.music();
    if (view === 'plan') return this._plan.pane();
    if (view === 'progress') return this._status.progress();
    if (view === 'done') return this._status.done();
    if (view === 'error') return this._status.error();
    return this._questions.image();
  }
}
