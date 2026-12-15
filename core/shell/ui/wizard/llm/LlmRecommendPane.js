import RecommendStep from '../../../../llm-server/ui/js/wizard/RecommendStep.js';
import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';

export default class LlmRecommendPane {
  static RECOMMEND_CHANNEL = 'core.llmServer.recommendModel';

  static CHOOSING = 'Reading your hardware & choosing a model…';

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
    this._fetching = false;
  }

  pane() {
    const L = this._w.state.llm.local;
    if (!L.rec) {
      this._fetch();
      return WizardPanes.questions('llmChoosing', { callout: LlmRecommendPane.CHOOSING });
    }
    return RecommendStep.pane(L.rec, L.hw || {}, {
      advanced: L.advanced,
      actions: [
        WizardPanes.action('go', 'Download & set up', () => this._step.runner.runSetup(), { tone: 'primary' }),
        WizardPanes.action('back', 'Change answers', () => { L.view = 'questions'; this._step.render(); }),
      ],
    });
  }

  pastedUrl() {
    const pane = this._step.livePane('recommend');
    return pane && pane.advanced[0] ? String(pane.advanced[0].value || '').trim() : null;
  }

  async _fetch() {
    if (this._fetching) return;
    this._fetching = true;
    const L = this._w.state.llm.local;
    let r;
    try { r = await window.ipcBridge.invoke(LlmRecommendPane.RECOMMEND_CHANNEL, L.answers); } catch (e) { r = { success: false, error: e.message }; }
    this._fetching = false;
    if (this._w.state.llm.mode !== 'local' || L.view !== 'recommend') return;
    if (!r || !r.success) {
      L.error = 'Couldn’t generate a recommendation: ' + ((r && r.error) || 'unknown error');
      L.view = 'error';
    } else {
      L.rec = r.recommendation;
      L.hw = r.hardware;
    }
    if (this._w.currentStepId() === 'llm') this._step.render();
  }
}
