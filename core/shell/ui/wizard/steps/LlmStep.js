import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';
import LlmExistingPane from '../llm/LlmExistingPane.js';
import LlmLocalRunner from '../llm/LlmLocalRunner.js';
import LlmLocalStatusPanes from '../llm/LlmLocalStatusPanes.js';
import LlmQuestionsPane from '../llm/LlmQuestionsPane.js';
import LlmRecommendPane from '../llm/LlmRecommendPane.js';
import LlmRemotePane from '../llm/LlmRemotePane.js';
import WizardState from '../WizardState.js';
import WizardStepView from './WizardStepView.js';

export default class LlmStep extends WizardStepView {
  static ID = 'llm';

  static DESC = 'Some of the features you picked (<em>ai-chat</em>, <em>selenium-driver</em>) need a language model. '
    + 'Run one locally, or bring your own API key.';

  static SWITCH_DESC = 'Point LumaBrowser at a model you already have, download one, or bring your own API key.';

  static CARDS = [
    {
      mode: 'local', type: null,
      title: 'Local AI', badge: 'On-device',
      desc: 'Runs entirely on this machine: private, no API key, no usage fees. We pick a model that fits your hardware and download it for you.',
    },
    {
      mode: 'remote', type: 'anthropic',
      title: 'Anthropic Claude', badge: 'API key',
      desc: 'Use your Anthropic API key. Highest quality, billed by Anthropic.',
    },
    {
      mode: 'remote', type: 'openai',
      title: 'OpenAI-Compatible', badge: 'API key',
      desc: 'OpenAI, LM Studio, Ollama, or any OpenAI-compatible endpoint.',
    },
  ];

  constructor(wizard) {
    super(wizard);
    this._configLoaded = false;
    this.runner = new LlmLocalRunner(wizard, this);
    this._remote = new LlmRemotePane(wizard, this);
    this._existing = new LlmExistingPane(wizard, this);
    this._questions = new LlmQuestionsPane(wizard, this);
    this._recommend = new LlmRecommendPane(wizard, this);
    this._status = new LlmLocalStatusPanes(wizard, this);
  }

  enter() {
    if (!this._state.llm.apiKey) {
      this._loadSavedConfig().then(() => {
        const llm = this._state.llm;
        if (!this._isCurrent('llm') || llm.local.busy) return;
        if (llm.mode === 'local' && llm.local.view !== 'questions') return;
        this.render();
      });
    }
    this.render();
  }

  render() {
    const llm = this._state.llm;
    const local = llm.local;
    const hideCards = llm.mode === 'local'
      && (local.busy || local.view === 'progress' || local.view === 'done' || local.view === 'error');
    if (llm.mode !== 'local' || local.view !== 'questions') this._w.clearSpeedTimers();
    this._show({
      title: 'Connect your LLM',
      desc: this._state.persona === 'switch' ? LlmStep.SWITCH_DESC : LlmStep.DESC,
      cards: hideCards ? [] : this._cards(),
      sections: llm.mode === 'remote' ? [this._remote.section()] : [],
      pane: llm.mode === 'local' ? this._localPane(local.view) : null,
    });
  }

  pastedUrl() {
    return this._recommend.pastedUrl();
  }

  _localPane(view) {
    if (view === 'existing') return this._existing.pane();
    if (view === 'recommend') return this._recommend.pane();
    if (view === 'progress') return this._status.progress();
    if (view === 'done') return this._status.done();
    if (view === 'error') return this._status.error();
    return this._questions.pane();
  }

  _cards() {
    const llm = this._state.llm;
    const isSel = (c) => (c.mode === 'local' ? llm.mode === 'local' : (llm.mode === 'remote' && llm.type === c.type));
    return LlmStep.CARDS.map((c) => WizardPanes.choice(`${c.mode}:${c.type || ''}`, c.title, c.desc, () => {
      this._pick(c.mode, c.type);
      this.render();
      this._w.renderFooter();
    }, { selected: isSel(c), badge: c.badge }));
  }

  _pick(mode, type) {
    const llm = this._state.llm;
    if (mode === 'local') { llm.mode = 'local'; return; }
    const changed = llm.type !== type;
    llm.mode = 'remote';
    llm.type = type;
    if (!changed) return;
    llm.endpoint = WizardState.endpointFor(type);
    llm.models = [];
    llm.selectedModel = '';
  }

  async _loadSavedConfig() {
    if (this._configLoaded) return;
    this._configLoaded = true;
    if (!window.ipcBridge || !window.ipcBridge.getProviderConfigs) return;
    try {
      const configs = await window.ipcBridge.getProviderConfigs();
      if (!Array.isArray(configs) || configs.length === 0) return;
      const remote = configs.filter((c) => c && !c.managedByCore);
      const first = remote.find((c) => c.endpoint && c.apiKey) || remote[0];
      if (first) LlmStep._prefill(this._state.llm, first);
    } catch (_) {}
  }

  static _prefill(llm, saved) {
    llm.type = saved.type || 'anthropic';
    llm.endpoint = saved.endpoint || llm.endpoint;
    llm.apiKey = saved.apiKey || '';
    llm.selectedModel = saved.selectedModel || '';
    llm.models = Array.isArray(saved.models) ? saved.models : [];
    if (saved.apiKey) llm.mode = 'remote';
  }
}
