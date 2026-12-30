const Models3dExtension = require('./Models3dExtension');

const extension = new Models3dExtension();

module.exports = {
  activate: (context) => extension.activate(context),
  deactivate: () => extension.deactivate(),
};
