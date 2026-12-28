const SiteExtensionsExtension = require('./SiteExtensionsExtension');

const extension = new SiteExtensionsExtension();

module.exports = {
  activate: (context) => extension.activate(context),
  deactivate: () => extension.deactivate(),
  builderDescriptor: () => extension.builderDescriptor(),
};
