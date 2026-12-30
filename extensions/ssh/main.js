const SshExtension = require('./SshExtension');

const extension = new SshExtension();

module.exports = {
  activate: (context) => extension.activate(context),
  deactivate: () => extension.deactivate(),
  getService: () => extension.getService(),
};
