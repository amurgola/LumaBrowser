const ContextSurface = require('./ContextSurface');
const EditorFeatureRegistry = require('../../text-editor/EditorFeatureRegistry');
const EditorApiCalls = require('../../text-editor/web/EditorApiCalls');

class TextEditorSurface extends ContextSurface {
  static NOT_READY = { status: 503, reply: { success: false, error: 'The editor service is not up yet.' } };

  constructor({ registry = EditorFeatureRegistry.shared, getService = () => null } = {}) {
    super();
    this._registry = registry;
    this._getService = getService;
  }

  get key() {
    return 'textEditor';
  }

  forExtension(extensionId) {
    return {
      registerFeature: (feature = {}) => this._registry.getById(this._registry.register(feature, extensionId).id),
      unregisterFeature: (featureId) => this._registry.unregister(featureId),
      listFeatures: () => this._registry.list(),
      capabilities: () => {
        const service = this._getService();
        return service ? service.capabilities() : null;
      },
      call: (request) => {
        const service = this._getService();
        return service ? EditorApiCalls.answer(service, request) : Promise.resolve(TextEditorSurface.NOT_READY);
      },
    };
  }
}

module.exports = TextEditorSurface;
