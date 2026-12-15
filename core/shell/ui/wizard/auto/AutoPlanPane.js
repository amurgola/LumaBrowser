import ByteFormatter from '../../../../llm-server/ui/js/format/ByteFormatter.js';
import AutoPlanView from '../../../../llm-server/ui/js/wizard/AutoPlanView.js';
import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';
import PlanText from '../PlanText.js';

export default class AutoPlanPane {
  static PLAN_CHANNEL = 'core.llmServer.planAutoSetup';

  static STORAGE_CHANNEL = 'core.llmServer.getStorageInfo';

  static IMAGE_SCAN_CHANNEL = 'core.imageServer.scanExistingLibraries';

  static PLANNING = 'Reading your hardware and choosing models…';

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
    this._planning = false;
  }

  pane() {
    const A = this._w.state.auto;
    if (!A.plan) {
      this._fetchPlan();
      return WizardPanes.questions('planning', { callout: AutoPlanPane.PLANNING });
    }
    const plain = this._w.isPlainCopy();
    return AutoPlanView.pane(A.plan, {
      hw: A.hw,
      plain,
      summary: PlanText.summaryLines(A.plan.summary, plain),
      actions: this._actions(),
    });
  }

  fill() {
    const A = this._w.state.auto;
    if (!A.plan) return;
    const line = WizardPanes.downloadLine(A.plan);
    this._imageChoice();
    this._fillStorageLine(Math.max(0, line.total - line.have));
  }

  async _fetchPlan() {
    if (this._planning) return;
    this._planning = true;
    const A = this._w.state.auto;
    let r;
    try { r = await window.ipcBridge.invoke(AutoPlanPane.PLAN_CHANNEL, { wantImage: A.wantImage, wantMusic: !!A.wantMusic }); } catch (e) { r = { success: false, error: e.message }; }
    this._planning = false;
    if (this._w.currentStepId() !== 'auto' || A.view !== 'plan') return;
    if (!r || !r.success || !r.plan || !r.plan.llm) {
      A.error = 'Could not build an automatic plan: ' + ((r && r.error) || 'no model fits this machine');
      A.view = 'error';
    } else {
      A.plan = r.plan;
      A.basePlan = r.plan;
      A.imageScan = null;
      A.hw = r.hardware || A.hw;
    }
    this._step.render();
  }

  _actions() {
    return [
      WizardPanes.action('go', 'Set it up', () => this._step.runner.run(), { tone: 'primary' }),
      this._secondaryAction(),
      WizardPanes.action('guided', 'Customize instead', () => {
        this._w.state.flow = 'guided';
        this._w.jumpTo('workflow');
      }, { tone: 'link' }),
    ];
  }

  _secondaryAction() {
    if (this._w.state.persona !== 'chat') return WizardPanes.action('change', 'Change answer', () => this._replan({ view: 'question' }));
    return this._w.state.auto.wantImage
      ? WizardPanes.action('noImages', 'Chat only', () => this._replan({ wantImage: false }))
      : WizardPanes.action('addImages', 'Add image generation', () => this._replan({ wantImage: true }));
  }

  _replan(patch) {
    Object.assign(this._w.state.auto, patch, { plan: null });
    this._step.render();
  }

  async _imageChoice() {
    const A = this._w.state.auto;
    if (!A.plan || !A.plan.image) return;
    if (!A.imageScan) {
      let r;
      try { r = await window.ipcBridge.invoke(AutoPlanPane.IMAGE_SCAN_CHANNEL); } catch (_) { r = { success: false }; }
      A.imageScan = r || { success: false };
    }
    const pane = this._livePlan();
    const choice = pane && WizardPanes.imageChoice(A.imageScan, A.plan, 'setup-wizard__help', (found) => {
      AutoPlanView.useImage(A, found);
      this._step.render();
    });
    if (choice) pane.imageChoice = [choice];
  }

  _fillStorageLine(needBytes) {
    Promise.resolve(window.ipcBridge.invoke(AutoPlanPane.STORAGE_CHANNEL)).then((r) => {
      const pane = this._livePlan();
      const free = Number(r && r.success && r.freeBytes) || 0;
      if (!pane || !(free > 0)) return;
      const tight = needBytes > 0 && free < needBytes * 1.1;
      const text = `Needs ${ByteFormatter.gb(needBytes)} of disk space, you have ${ByteFormatter.gb(free)} free`
        + (tight ? '. That is not enough: free some space or choose a smaller setup.' : '.');
      pane.metaLines = [...pane.metaLines.filter((line) => line.key !== 'storage'), { key: 'storage', text, warn: tight }];
    }).catch(() => {});
  }

  _livePlan() {
    return this._w.currentStepId() === 'auto' && this._w.state.auto.view === 'plan' ? this._step.livePane('plan') : null;
  }
}
