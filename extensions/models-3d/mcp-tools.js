const Models3dToolCalls = require('./tools/Models3dToolCalls');
const Models3dToolSet = require('./tools/Models3dToolSet');

const toolCalls = new Models3dToolCalls();

module.exports = {
  tools: Models3dToolSet.TOOLS,
  handler: (toolName, args, opts) => toolCalls.handle(toolName, args, opts),
  bind: (services) => toolCalls.bind(services),
};
