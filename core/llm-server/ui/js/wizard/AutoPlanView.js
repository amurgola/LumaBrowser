import HardwareText from '../setup/HardwareText.js';
import QuantText from '../setup/QuantText.js';
import ExistingImagePlan from '../setup/ExistingImagePlan.js';
import ExistingLibraries from './ExistingLibraries.js';
import StorageLine from './StorageLine.js';
import WizardPanes from './WizardPanes.js';
import WritingHelpChoice from './WritingHelpChoice.js';

export default class AutoPlanView {
  static LOADING = ['Reading your hardware', 'Choosing models', 'Preparing the plan'];

  static pane(plan, { hw, plain = false, summary, extraMeta = [], actions = [] }) {
    const tier = plan.tier;
    return WizardPanes.rec('plan', {
      head: tier ? `${tier.name}: ${tier.whatYouGet}` : 'Picked for your hardware',
      name: plan.llm.label,
      quant: plain ? '' : (plan.llm.quant || ''),
      quantTitle: plain ? '' : QuantText.title(plan.llm.quant),
      metaLines: [...WizardPanes.lines([WizardPanes.downloadLine(plan).text]), ...extraMeta],
      whyLines: WizardPanes.lines(summary || plan.summary || []),
      hw: HardwareText.hardwareLine(hw) || '',
      actions,
    });
  }

  static useImage(A, found) {
    const base = A.basePlan || A.plan;
    A.plan = found ? ExistingImagePlan.withExisting(base, found) : base;
  }

  static async render(w) {
    const A = w.state.auto;
    if (!A.plan && !(await AutoPlanView._loadPlan(w))) return;
    const plan = A.plan;
    w.showPane(AutoPlanView.pane(plan, {
      hw: w.state.hw,
      actions: [
        WizardPanes.action('go', 'Set it up', () => w.autoFlow.run(), { tone: 'primary', block: true }),
        WizardPanes.action('guided', 'Customize instead', () => w.startGuided(), { tone: 'link' }),
      ],
    }));
    const live = () => w.livePane('plan');
    AutoPlanView._fillImageChoice(w, live);
    ExistingLibraries.fill(w, live, () => ({ runtimeId: plan.llm.runtimeId, contextSize: plan.llm.contextSize, kvCacheType: plan.llm.kvCacheType }));
    StorageLine.fill(live, WizardPanes.downloadLine(plan).total, w.api());
    WritingHelpChoice.fill(live);
  }

  static async _loadPlan(w) {
    const A = w.state.auto;
    w.showLoading(AutoPlanView.LOADING);
    let result;
    try { result = await w.api().planAutoSetup({ wantImage: A.wantImage, wantMusic: !!A.wantMusic }); } catch (e) { result = { success: false, error: e.message }; }
    if (!w.state || w.state.mode !== 'auto' || A.view !== 'plan') return false;
    if (!result || !result.success || !result.plan || !result.plan.llm) {
      A.error = 'Couldn’t build an automatic plan: ' + ((result && result.error) || 'no model fits this machine');
      A.view = 'error';
      w.render();
      return false;
    }
    A.plan = result.plan;
    A.basePlan = result.plan;
    A.imageScan = null;
    w.state.hw = result.hardware || w.state.hw;
    w.timers.clear();
    return true;
  }

  static async _fillImageChoice(w, live) {
    const A = w.state.auto;
    const api = w.imageApi();
    if (!A.plan || !A.plan.image || !api || !api.scanExistingLibraries) return;
    if (!A.imageScan) {
      let scan;
      try { scan = await api.scanExistingLibraries(); } catch (_) { scan = { success: false }; }
      if (!w.state || w.state.mode !== 'auto' || w.state.auto !== A) return;
      A.imageScan = scan || { success: false };
    }
    const pane = live();
    const choice = WizardPanes.imageChoice(A.imageScan, A.plan, 'wz-dim', (found) => { AutoPlanView.useImage(A, found); w.render(); });
    if (pane && choice) pane.imageChoice = [choice];
  }
}
