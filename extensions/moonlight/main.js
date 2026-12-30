const MoonlightExtension = require('./MoonlightExtension');

const extension = new MoonlightExtension();

module.exports = {
  activate: (context) => extension.activate(context),
  deactivate: () => extension.deactivate(),
  getExtension: () => extension,
};
