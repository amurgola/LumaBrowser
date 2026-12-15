export default class StoryModels {
  static CONTEXT_OPTIONS = [
    { value: '', label: 'Keep current' },
    { value: '4096', label: '4k' },
    { value: '8192', label: '8k' },
    { value: '16384', label: '16k' },
    { value: '32768', label: '32k' },
    { value: '65536', label: '64k' },
    { value: '131072', label: '128k' },
  ];

  static async languageModels(api) {
    const locals = await StoryModels._localModels(api);
    const remote = await StoryModels._remoteModels(api);
    const options = [{ value: '', label: 'Use current chat model' }]
      .concat(locals.map((model) => ({ value: model.ref, label: 'Local · ' + (model.displayName || model.name || model.ref) })))
      .concat(remote.filter((model) => model.role !== 'helper').map((model) => ({ value: model.ref, label: model.label || model.ref })));
    return { options, locals };
  }

  static sideModelOptions(languageModels) {
    const rest = ((languageModels && languageModels.options) || []).filter((option) => option.value);
    return [{ value: '', label: 'Same as the story model' }, { value: 'helper', label: 'Helper model (Setup)' }].concat(rest);
  }

  static async imageModels(api) {
    try {
      const reply = api && api.image && api.image.getModelsView ? await api.image.getModelsView() : null;
      const list = (reply && reply.success && reply.scan && reply.scan.models) || [];
      return list.map((model) => ({ value: model.id, label: model.displayName || model.id, kind: model.kind, supportsEdit: !!model.supportsEdit, grouping: model.grouping }));
    } catch (_) { return []; }
  }

  static async applyChoice(api, data, locals) {
    try {
      if (!api || !api.setDefaults) return;
      const ref = (data && data.llmModel) || '';
      const contextSize = parseInt((data && data.llmCtx) || '', 10);
      const local = ref && String(ref).indexOf('local::') === 0
        ? (locals || []).find((model) => model && model.ref === ref) : null;
      const patch = {};
      if (local && local.path) patch.modelPath = local.path;
      if (contextSize > 0 && (local || !ref)) patch.contextSize = contextSize;
      if (Object.keys(patch).length) await api.setDefaults(patch);
    } catch (_) {}
  }

  static async assistModel(api, rootModel) {
    const ref = (rootModel && rootModel.llmModel) || '';
    if (!ref) return undefined;
    if (String(ref).indexOf('local::') === 0) {
      const contextSize = parseInt((rootModel && rootModel.llmCtx) || '', 10);
      if (contextSize > 0 && api && api.setDefaults) {
        try { await api.setDefaults({ contextSize }); } catch (_) {}
      }
    }
    return ref;
  }

  static async _localModels(api) {
    try {
      const reply = api && api.getLocalModelOptions ? await api.getLocalModelOptions() : null;
      return (reply && reply.success && Array.isArray(reply.models)) ? reply.models : [];
    } catch (_) { return []; }
  }

  static async _remoteModels(api) {
    try {
      const reply = api && api.listModels ? await api.listModels() : null;
      return (reply && reply.success && Array.isArray(reply.models)) ? reply.models.filter((model) => !model.isLocal) : [];
    } catch (_) { return []; }
  }
}
