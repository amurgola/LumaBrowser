import WizardPersonas from '../WizardPersonas.js';
import WorkflowPresets from '../WorkflowPresets.js';
import WizardStepView from './WizardStepView.js';

export default class DoneStep extends WizardStepView {
  static ID = 'done';

  static DESC = 'Here\'s what you picked. Click <strong>Finish setup</strong> to apply and open LumaBrowser.';

  render() {
    this._show({
      title: 'Ready to launch',
      desc: DoneStep.DESC,
      sections: [{
        key: 'summary',
        kind: 'summary',
        rows: this._summaryRows(this._w.enabledExtensions()),
        autoUpdate: true,
        statusText: '',
        statusTone: '',
      }],
    });
    this._fillApiLine();
    this._reflectAutoUpdate();
  }

  summary() {
    return this.liveSection('summary');
  }

  _summaryRows(enabledIds) {
    const s = this._state;
    const plain = this._w.isPlainCopy();
    const rows = [[plain ? 'Path' : 'Workflow', this._pathLabel(plain)]];
    if (!plain) rows.push(['Features', this._featureNames(enabledIds)]);
    if (WorkflowPresets.needsLlm(enabledIds)) rows.push([plain ? 'Chat model' : 'LLM', DoneStep._llmLabel(s.llm, plain)]);
    const images = this._imagesLabel(plain);
    if (images !== null) rows.push(['Images', images]);
    if (s.persona === 'build') rows.push(['Agent API', 'Loading…']);
    if (enabledIds.includes('notification-interceptor')) rows.push(['Webhook', s.webhookUrl || 'Not set (capture-and-log only)']);
    return rows.map(([label, value]) => ({ key: label, label, value }));
  }

  _pathLabel(plain) {
    if (plain) {
      const persona = WizardPersonas.find(this._state.persona);
      return persona ? persona.title : 'Chat';
    }
    const preset = WorkflowPresets.find(this._state.workflow);
    return preset ? preset.title : 'Not set';
  }

  _featureNames(enabledIds) {
    const names = enabledIds.map((id) => this._w.extensionName(id));
    return names.length ? names.join(', ') : 'None';
  }

  static _llmLabel(llm, plain) {
    if (llm.mode !== 'local') return `${llm.type} · ${llm.selectedModel || 'not set'}`;
    if (plain) return llm.local.done ? 'Ready' : 'Not set up';
    return `Local · ${llm.local.modelName || 'not set'}`;
  }

  _imagesLabel(plain) {
    const I = this._state.image;
    const A = this._state.auto;
    if (!I || !I.resolved) return null;
    if (I.done) return plain ? 'Ready' : ((I.rec && I.rec.model && (I.rec.model.label || I.rec.model.id)) || 'Local image generation');
    if (this._state.flow === 'auto' && A.plan && A.plan.image && A.imageError) return `Failed (${A.imageError}), retry from the Image tab`;
    return 'Not installed, add later from the Image tab';
  }

  _fillApiLine() {
    const api = window.electronAPI;
    if (this._state.persona !== 'build' || !api) return;
    const write = (text) => {
      const summary = this.summary();
      const row = summary && summary.rows.find((r) => r.key === 'Agent API');
      if (row) row.value = text;
    };
    Promise.all([
      api.getApiPort ? api.getApiPort().catch(() => null) : null,
      api.getMcpEnabled ? api.getMcpEnabled().catch(() => null) : null,
    ]).then(([port, mcp]) => {
      const bits = [];
      if (port) bits.push(`REST on http://localhost:${port}`);
      bits.push(mcp === false ? 'MCP off' : 'MCP on');
      write(bits.join(', '));
    }).catch(() => { write('See Settings > API'); });
  }

  _reflectAutoUpdate() {
    const api = window.electronAPI;
    if (!api || !api.getAutoCheckUpdates) return;
    api.getAutoCheckUpdates().then((v) => {
      const summary = this.summary();
      if (summary) summary.autoUpdate = v !== false;
    }).catch(() => {});
  }
}
