const Models3dToolSet = require('./Models3dToolSet');

class Models3dToolCalls {
  static NOT_READY = 'The 3D Models add-on is not active.';

  constructor() {
    this._services = null;
  }

  bind(services) {
    this._services = services || null;
  }

  async handle(toolName, args, opts = null) {
    if (!this._services) return Models3dToolCalls._reply({ success: false, text: Models3dToolCalls.NOT_READY });
    const call = this._callFor(toolName);
    if (!call) return Models3dToolCalls._reply({ success: false, text: `Unknown tool: ${toolName}` });
    try {
      return Models3dToolCalls._reply(await call(args || {}, opts || {}));
    } catch (error) {
      return Models3dToolCalls._reply({ success: false, text: `${toolName} failed: ${error.message}` });
    }
  }

  _callFor(toolName) {
    if (toolName === Models3dToolSet.DESIGN) return (args, opts) => this._services.designer.design(args, opts);
    if (toolName === Models3dToolSet.SHOW) return (args, opts) => this._services.shower.show(args, opts);
    if (toolName === Models3dToolSet.GENERATE) return (args, opts) => this._services.generator.generate(args, opts);
    return null;
  }

  static _reply(result) {
    return { content: [{ type: 'text', text: result.text }], ...(result.success ? {} : { isError: true }) };
  }
}

module.exports = Models3dToolCalls;
