const AgentSetupRun = require('./AgentSetupRun');

class SiteSetupMode {
  static MODE_ID = AgentSetupRun.MODE_ID;
  static TEMPERATURE = 0.2;
  static MAX_ITERATIONS = 30;
  static NO_RUN = 'This setup is no longer running. Reply only: "The setup has ended."';

  static PAGE_TOOLS = Object.freeze([
    'observe_page', 'click', 'click_at', 'locate', 'type', 'fill_form', 'press_key', 'scroll',
    'select_option', 'set_date', 'set_slider',
    'get_source', 'screenshot', 'wait_for', 'get_element', 'extract_data', 'collect_list',
    'navigate',
  ]);

  constructor({ runFor }) {
    this._runFor = runFor;
  }

  descriptor() {
    return {
      id: SiteSetupMode.MODE_ID,
      label: 'Site setup',
      description: 'Carries out a setup an add-on offers for the site in your tab.',
      requirements: ['llm'],
      hidden: true,
      agent: true,
      choices: false,
      buildTurn: (args) => this.buildTurn(args),
    };
  }

  buildTurn({ conversationId, modelRef = null } = {}) {
    const run = this._runFor(conversationId);
    if (!run) return { systemPrompt: SiteSetupMode.NO_RUN, agent: true, allowedTools: [], noBrowser: true, modelRef };
    const turn = run.turn();
    return {
      systemPrompt: turn.systemPrompt,
      temperature: SiteSetupMode.TEMPERATURE,
      agent: true,
      tools: turn.tools,
      allowedTools: [...SiteSetupMode.PAGE_TOOLS.filter((name) => !turn.withheld.includes(name)), ...turn.toolNames],
      workTabId: run.tab.id,
      agentBudget: { maxIterations: SiteSetupMode.MAX_ITERATIONS },
      modelRef,
    };
  }
}

module.exports = SiteSetupMode;
