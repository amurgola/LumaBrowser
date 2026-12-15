const NotesExtension = require('./NotesExtension');

const extension = new NotesExtension();

module.exports = {
  activate: (context) => extension.activate(context),
  deactivate: () => extension.deactivate(),
  getApi: () => extension.getApi(),
};
