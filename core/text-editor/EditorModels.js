const ExtensionGlobals = require('../shell/extensions/ExtensionGlobals');

class EditorModels {
  static list(router = ExtensionGlobals.chatRouter()) {
    const listed = router && typeof router.listModels === 'function' ? router.listModels() : null;
    if (!listed || !Array.isArray(listed.models)) return { models: [], defaultRef: null };
    const models = listed.models
      .filter((model) => model && model.ref && model.role !== 'helper')
      .map((model) => ({ ref: model.ref, label: model.label || model.ref, isLocal: !!model.isLocal }));
    return { models, defaultRef: listed.defaultRef || null };
  }
}

module.exports = EditorModels;
