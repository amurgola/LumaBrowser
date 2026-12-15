const ContextSurface = require('./ContextSurface');
const EditorFeatureRegistry = require('../../text-editor/EditorFeatureRegistry');

class TextEditorSurface extends ContextSurface {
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
    };
  }
}

module.exports = TextEditorSurface;
