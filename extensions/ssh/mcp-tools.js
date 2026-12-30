const main = require('./main.js');
const SshTools = require('./SshTools');

module.exports = {
  tools: SshTools.TOOLS,
  handler: (toolName, args = {}) => SshTools.handle(main.getService(), toolName, args),
};
