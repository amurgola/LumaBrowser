const MoonlightToolSet = require('./tools/MoonlightToolSet');
const main = require('./main');

module.exports = {
  tools: MoonlightToolSet.TOOLS,
  handler: (toolName, args) => main.getExtension().toolCalls().handle(toolName, args),
};
