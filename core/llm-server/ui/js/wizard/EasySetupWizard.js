import ResonantView from '../resonant/ResonantView.js';
import AutoSetupFlow from './AutoSetupFlow.js';
import GuidedSteps from './GuidedSteps.js';
import HostPlatform from './HostPlatform.js';
import ImageStep from './ImageStep.js';
import LoadingSteps from './LoadingSteps.js';
import RecommendStep from './RecommendStep.js';
import WizardPanes from './WizardPanes.js';
import WizardState from './WizardState.js';
import WizardTemplates from './WizardTemplates.js';
import SpeedPreviews from './SpeedPreviews.js';
import WizardTimers from './WizardTimers.js';
import UiParts from '../templates/UiParts.js';

export default class EasySetupWizard {
  static STEP_TITLES = ['Welcome', 'How will you use it?', 'Speed tolerance', 'Context length', 'Your recommendation', 'Image generation'];

  static STEPS = [GuidedSteps.welcome, GuidedSteps.useCase, GuidedSteps.speed, GuidedSteps.context, RecommendStep.render, ImageStep.render];

  static MARKUP = '<div class="luma-modal-overlay wz-overlay" res-attr="{ hidden: !open }" res-onclick="res.backdrop">'
    + '<div class="luma-modal wz-modal">'
    + '<button class="luma-icon-btn luma-icon-btn--sq luma-modal-x wz-x" title="Close" aria-label="Close" res-onclick="res.close" '
    + 'res-attr="{ disabled: closeLocked }"></button>'
    + '<div class="wz-steps"><span style="display:contents" res="dots" res-use="wizardDot" res-container></span>'
    + '<span class="wz-step-name" res="stepName"></span></div>'
    + '<div class="wz-body" res="pane" res-use="pane" res-use-by="kind" res-container></div>'
    + '<div class="wz-foot" res-display="backShown || nextShown">'
    + UiParts.button({
      label: 'Back', on: 'back', cls: 'wz-back',
      attrs: 'style: \'visibility:\' + (backShown ? \'visible\' : \'hidden\'), disabled: backLocked',
    })
    + UiParts.button({
      labelVar: 'nextLabel', on: 'next', tone: 'primary', cls: 'wz-next',
      attrs: 'hidden: !nextShown, disabled: !nextEnabled',
    })
    + '</div></div></div>';

  static DOT = '<span class="wz-dot" res-style="state"></span>';

  constructor(opts) {
    const options = opts || {};
    this._getRoot = options.getApi || (() => window.llmDiagAPI);
    this._nav = options.nav || (typeof navigator !== 'undefined' ? navigator : {});
    this.isMac = HostPlatform.isMac(this._nav);
    this.overlay = null;
    this.state = null;
    this.timers = new WizardTimers();
    this.autoFlow = new AutoSetupFlow(this);
    this._view = null;
    this._backAction = null;
    this._speed = new SpeedPreviews((id) => this.timers.add(id));
    this._launchView = null;
  }

  root() {
    return this._getRoot();
  }

  api() {
    return this._getRoot();
  }

  imageApi() {
    const root = this._getRoot();
    return root && root.image;
  }

  musicOffered() {
    return !HostPlatform.isMacPlatform(this._nav);
  }

  install() {
    const button = document.querySelector('#setupRoot .page-sub .wz-launch');
    if (this._launchView || !button) return;
    this._launchView = new ResonantView({ handlers: { open: () => this.open() } }).mount(button);
  }

  open() {
    if (!this._view) this._mountOverlay();
    this.state = WizardState.initial();
    this._view.set({ open: true, closeLocked: false });
    this.render();
  }

  close() {
    this.timers.clear();
    if (this._view) this._view.set({ open: false, pane: [] });
    this.state = null;
  }

  goChat() {
    this.close();
    window.dispatchEvent(new CustomEvent('luma-switch-mode', { detail: 'chat' }));
  }

  startGuided() {
    this.state.mode = 'guided';
    this.state.step = 1;
    this.render();
  }

  setCloseDisabled(disabled) {
    this._view.state.closeLocked = disabled;
  }

  setBackLocked(locked) {
    this._view.state.backLocked = locked;
  }

  render() {
    this.timers.clear();
    this._speed.reset();
    if (this.state.mode === 'auto') return this.autoFlow.render();
    this.paintStages(EasySetupWizard.STEP_TITLES, this.state.step);
    this._paintFoot();
    EasySetupWizard.STEPS[this.state.step](this);
    return undefined;
  }

  answered() {
    this._paintFoot();
    EasySetupWizard.STEPS[this.state.step](this);
  }

  showPane(pane) {
    this._view.set({ pane: [pane] });
    this._startTyping();
    return this._view.state.pane[0];
  }

  livePane(key) {
    const pane = this._view && this._view.state.pane[0];
    return pane && pane.key === key ? pane : null;
  }

  showLoading(texts) {
    this.showPane(WizardPanes.loading(texts));
    this.timers.add(LoadingSteps.start(() => this.livePane('loading')));
  }

  paintStages(titles, stage) {
    this._view.set({
      dots: titles.map((title, index) => ({ key: String(index), state: index === stage ? 'on' : (index < stage ? 'done' : '') })),
      stepName: titles[stage],
    });
  }

  paintAutoFoot(backShown, action) {
    this._backAction = action;
    this._view.set({ backShown, backLocked: false, nextShown: false });
  }

  stepAnswered() {
    const { step, answers } = this.state;
    if (step === 1) return !!answers.useCase;
    if (step === 2) return !!answers.tkPref;
    if (step === 3) return !!answers.ctxPref;
    return true;
  }

  _paintFoot() {
    const step = this.state.step;
    this._backAction = null;
    this._view.set({
      backShown: !(step === 0 || step === 5 || (step === 4 && this.state.llmDone)),
      backLocked: this.state.busy,
      nextShown: !(step === 0 || step === 4 || step === 5),
      nextEnabled: this.stepAnswered(),
      nextLabel: step === 3 ? 'See recommendation' : 'Next',
    });
  }

  _onNext() {
    if (!this.stepAnswered() || this.state.busy) return;
    if (this.state.step < 4) { this.state.step++; this.render(); }
  }

  _onBack() {
    if (this._backAction) { this._backAction(); return; }
    if (this.state.step > 0 && !this.state.busy) { this.state.step--; this.render(); }
  }

  _mountOverlay() {
    const host = document.body.appendChild(document.createElement('div'));
    this._view = new ResonantView({
      markup: EasySetupWizard.MARKUP,
      templates: { ...WizardTemplates.TEMPLATES, wizardDot: EasySetupWizard.DOT },
      state: {
        open: false, closeLocked: false, dots: [], stepName: '', pane: [],
        backShown: false, backLocked: false, nextShown: false, nextEnabled: false, nextLabel: 'Next',
      },
      handlers: {
        ...WizardTemplates.HANDLERS,
        close: () => this.close(),
        backdrop: (_item, event) => { if (event.target === event.currentTarget) this.close(); },
        back: () => this._onBack(),
        next: () => this._onNext(),
      },
    }).mount(host);
    this.overlay = host.querySelector('.wz-overlay');
  }

  async _startTyping() {
    await this._view.settled();
    if (this._view.isMounted) this._speed.startIn(this.overlay);
  }
}
