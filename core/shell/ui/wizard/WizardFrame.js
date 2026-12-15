import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import SpeedPreviews from '../../../llm-server/ui/js/wizard/SpeedPreviews.js';
import SetupWizardTemplates from './SetupWizardTemplates.js';

export default class WizardFrame {
  constructor(frameEl, { back, next, skip, addTimer }) {
    this._frameEl = frameEl;
    this._actions = { back, next, skip };
    this._speed = new SpeedPreviews(addTimer);
    this._view = null;
  }

  mount() {
    this._view = new ResonantView({
      markup: SetupWizardTemplates.FRAME,
      templates: SetupWizardTemplates.TEMPLATES,
      state: {
        steps: [], panel: [], progressText: '', locked: false,
        backHidden: false, backDisabled: true, nextLabel: 'Continue', nextDisabled: true, skipHidden: true, skipLabel: 'Skip setup',
      },
      handlers: {
        ...SetupWizardTemplates.HANDLERS,
        back: () => this._actions.back(),
        next: () => this._actions.next(),
        skip: () => this._actions.skip(),
      },
    }).mount(this._frameEl);
    return this;
  }

  element(id) {
    return this._frameEl.querySelector(`#${id}`);
  }

  showSteps(steps, currentIndex) {
    this._view.state.steps = steps.map((step, index) => ({
      key: step.id,
      number: String(index + 1),
      label: step.label,
      cls: index === currentIndex ? 'setup-wizard__step--current' : (index < currentIndex ? 'setup-wizard__step--done' : ''),
    }));
  }

  showPanel(panel) {
    this._view.state.panel = [panel];
    this._startTyping();
    return this._view.state.panel[0];
  }

  livePanel(stepId) {
    const panel = this._view && this._view.state.panel[0];
    return panel && panel.key === stepId ? panel : null;
  }

  setFooter(values) {
    this._view.set(values);
  }

  footer() {
    return this._view.state;
  }

  resetTyping() {
    this._speed.reset();
  }

  settled() {
    return this._view.settled();
  }

  flush() {
    this._view.flush();
  }

  async _startTyping() {
    await this._view.settled();
    if (this._view.isMounted) this._speed.startIn(this.element('setupWizardBody'));
  }
}
