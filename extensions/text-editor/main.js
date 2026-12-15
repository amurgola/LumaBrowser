const TextEditorExtension = require('./TextEditorExtension');

const extension = new TextEditorExtension();

module.exports = {
  activate: (context) => extension.activate(context),
  deactivate: () => extension.deactivate(),
  getApi: () => extension.getApi(),
};
