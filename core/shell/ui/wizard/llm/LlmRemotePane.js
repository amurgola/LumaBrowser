export default class LlmRemotePane {
  static FETCH_LABEL = 'Fetch models';

  static FIELDS = { setupLlmEndpoint: 'endpoint', setupLlmKey: 'apiKey', setupLlmModel: 'selectedModel' };

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
  }

  section() {
    const llm = this._w.state.llm;
    return {
      key: 'remote',
      kind: 'remote',
      endpoint: llm.endpoint,
      apiKey: llm.apiKey,
      selectedModel: llm.selectedModel,
      modelOptions: LlmRemotePane._options(llm),
      fetchLabel: LlmRemotePane.FETCH_LABEL,
      fetching: false,
      statusText: '',
      statusTone: '',
      run: (_entry, event) => this._edit(event.target),
      onPress: () => this._fetchModels(),
    };
  }

  static _options(llm) {
    if (llm.models.length === 0) return [{ value: '', label: 'Fetch models to populate…' }];
    return llm.models.map((m) => {
      const id = m && m.id ? m.id : String(m);
      return { value: id, label: id };
    });
  }

  _edit(control) {
    const field = control && LlmRemotePane.FIELDS[control.id];
    if (!field) return;
    const llm = this._w.state.llm;
    llm[field] = field === 'endpoint' ? String(control.value || '').trim() : control.value;
    this._w.renderFooter();
  }

  async _fetchModels() {
    const llm = this._w.state.llm;
    if (!llm.endpoint) { this._write({ statusTone: 'err', statusText: 'Enter an endpoint first.' }); return; }
    this._write({ fetching: true, fetchLabel: 'Fetching…', statusTone: 'info', statusText: 'Contacting provider…' });
    try {
      const result = await window.ipcBridge.fetchModelsForEndpoint(llm.type, llm.endpoint, llm.apiKey || null);
      if (result && result.success && Array.isArray(result.models) && result.models.length > 0) this._loaded(result.models);
      else this._write({ statusTone: 'err', statusText: (result && result.error) || 'No models returned. Check endpoint and key.' });
    } catch (err) {
      this._write({ statusTone: 'err', statusText: err.message || 'Fetch failed.' });
    } finally {
      this._write({ fetching: false, fetchLabel: LlmRemotePane.FETCH_LABEL });
    }
  }

  _loaded(models) {
    const llm = this._w.state.llm;
    llm.models = models;
    llm.selectedModel = (models[0] && models[0].id) || '';
    this._step.render();
    this._w.renderFooter();
    this._write({ statusTone: 'ok', statusText: `Loaded ${models.length} model${models.length === 1 ? '' : 's'}.` });
  }

  _write(values) {
    const section = this._step.liveSection('remote');
    if (section) Object.assign(section, values);
  }
}
