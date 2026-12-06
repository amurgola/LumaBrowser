const ContextSurface = require('./ContextSurface');
const SiteSetupRegistry = require('../../site-setup/SiteSetupRegistry');

class SiteSetupSurface extends ContextSurface {
  constructor({ registry = SiteSetupRegistry.shared, getService = () => null } = {}) {
    super();
    this._registry = registry;
    this._getService = getService;
  }

  get key() {
    return 'siteSetup';
  }

  forExtension(extensionId, manifest = {}) {
    const source = manifest.name || extensionId;
    return {
      register: (offer = {}) => this._registry.getById(this._registry.register({ source, ...offer }, extensionId).id),
      unregister: (offerId) => this._registry.unregister(offerId),
      refresh: () => {
        const service = this._getService();
        if (service) service.refreshAll();
      },
    };
  }
}

module.exports = SiteSetupSurface;
