class AutomationServerMcpTools {
  static ACTIONS = ['status', 'start', 'stop'];
  static NO_INPUT = { type: 'object', properties: {}, additionalProperties: false };

  constructor({ prefix, extensionId, descriptions }) {
    this._prefix = prefix;
    this._extensionId = extensionId;
    this.tools = AutomationServerMcpTools.ACTIONS.map((action) => ({
      name: `${prefix}_${action}`, description: descriptions[action], inputSchema: AutomationServerMcpTools.NO_INPUT,
    }));
    this.handler = null;
  }

  bind(api) {
    this.handler = async (toolName) => {
      const payload = await this._run(api, toolName);
      return { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
    };
  }

  async _run(api, toolName) {
    const action = AutomationServerMcpTools.ACTIONS.find((name) => toolName === `${this._prefix}_${name}`);
    if (!action) throw new Error(`Unknown ${this._extensionId} tool: ${toolName}`);
    return api[action]();
  }
}

module.exports = AutomationServerMcpTools;
