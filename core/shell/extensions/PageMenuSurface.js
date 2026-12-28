const ContextSurface = require('./ContextSurface');
const PageMenuRegistry = require('../context-menu/PageMenuRegistry');

class PageMenuSurface extends ContextSurface {
  constructor({ registry = PageMenuRegistry.shared } = {}) {
    super();
    this._registry = registry;
  }

  get key() {
    return 'pageMenu';
  }

  forExtension(extensionId) {
    return {
      register: (contribution = {}) => this._registry.register(contribution, extensionId).id,
      unregister: (contributionId) => this._registry.unregister(contributionId),
    };
  }
}

module.exports = PageMenuSurface;
