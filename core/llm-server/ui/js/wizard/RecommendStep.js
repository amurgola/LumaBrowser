import ByteFormatter from '../format/ByteFormatter.js';
import HardwareText from '../setup/HardwareText.js';
import QuantText from '../setup/QuantText.js';
import ExistingLibraries from './ExistingLibraries.js';
import HfSearchPanel from './HfSearchPanel.js';
import LlmSetupFlow from './LlmSetupFlow.js';
import StorageLine from './StorageLine.js';
import WizardPanes from './WizardPanes.js';
import WritingHelpChoice from './WritingHelpChoice.js';

export default class RecommendStep {
  static STEP = 4;

  static LOADING = ['Reading your hardware', 'Choosing a model', 'Preparing the recommendation'];

  static WARNINGS = {
    'cpu-only': 'No usable GPU detected: this will run on CPU and may feel slow.',
    spill: 'This pick spills past VRAM into system RAM: capable, but slower.',
  };

  static async render(w) {
    w.showLoading(RecommendStep.LOADING);
    let result;
    try { result = await w.api().recommendModel(w.state.answers); } catch (e) { result = { success: false, error: e.message }; }
    if (!w.state || w.state.step !== RecommendStep.STEP) return;
    w.timers.clear();
    if (!result || !result.success) {
      w.showPane(WizardPanes.error('recommendError', { message: 'Couldn’t generate a recommendation: ' + ((result && result.error) || 'unknown error') }));
      return;
    }
    w.state.rec = result.recommendation;
    w.state.hw = result.hardware;
    RecommendStep._card(w, w.state.rec);
  }

  static _card(w, rec) {
    const search = new HfSearchPanel(w, () => RecommendStep._search(w), w.isMac);
    w.showPane(RecommendStep.pane(rec, w.state.hw, {
      advanced: w.state.advanced,
      search: search.entry(),
      actions: [WizardPanes.action('go', 'Download & set up', () => new LlmSetupFlow(w).run(), { tone: 'primary', block: true })],
    }));
    const live = () => w.livePane('recommend');
    StorageLine.fill(live, rec.approxBytes, w.api());
    ExistingLibraries.fill(w, live, () => ({ runtimeId: rec.runtimeId, contextSize: rec.contextSize, kvCacheType: rec.kvCacheType }));
    WritingHelpChoice.fill(live);
  }

  static pane(rec, hw, { advanced, search = null, actions = [] }) {
    return WizardPanes.rec('recommend', {
      head: 'Recommended for you',
      name: rec.label,
      quant: rec.quant || '',
      quantTitle: QuantText.title(rec.quant),
      metaLines: WizardPanes.lines([`~${ByteFormatter.gb(rec.approxBytes)} download · ${rec.contextSize.toLocaleString()} ctx · ${rec.runtimeId}`]),
      why: rec.rationale || '',
      hw: HardwareText.hardwareLine(hw) || '',
      warnings: rec.warnId ? [WizardPanes.callout('warn', RecommendStep.WARNINGS[rec.warnId] || RecommendStep.WARNINGS.spill, 'warn')] : [],
      advanced: [{
        key: 'advanced',
        summary: search ? 'Advanced: browse HuggingFace for a specific model' : 'Advanced: use a specific HuggingFace model',
        placeholder: search ? '…or paste a .gguf URL  (owner/repo/file.gguf)'
          : 'https://huggingface.co/owner/repo/resolve/main/model.gguf  (or owner/repo/file.gguf)',
        value: advanced || '',
        help: 'Leave blank to use the recommendation above.',
        search: search ? [search] : [],
      }],
      actions,
    });
  }

  static _search(w) {
    const pane = w.livePane('recommend');
    return pane && pane.advanced[0] ? pane.advanced[0].search[0] : null;
  }
}
