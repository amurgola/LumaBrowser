const PasswordAuthExtension = require('./PasswordAuthExtension');

const extension = new PasswordAuthExtension();

module.exports = {
  activate: (context) => extension.activate(context),
  deactivate: () => extension.deactivate(),
};
