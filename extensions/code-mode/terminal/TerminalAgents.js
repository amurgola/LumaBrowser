const TerminalModels = require('./TerminalModels');

class TerminalAgents {
  static resolve(agentManager, nameOrId) {
    if (!agentManager || typeof agentManager.listAgents !== 'function') return null;
    const key = String(nameOrId).trim().toLowerCase();
    const agents = agentManager.listAgents() || [];
    return agents.find((a) => String(a.id).toLowerCase() === key)
      || agents.find((a) => String(a.name || '').trim().toLowerCase() === key)
      || null;
  }

  static turnOf(agentManager, agentId) {
    try { return agentManager.buildTurn(agentId); } catch (_) { return null; }
  }

  static pinOf(agentManager, agent) {
    const turn = agent ? TerminalAgents.turnOf(agentManager, agent.id) : null;
    return (turn && turn.modelRef) || null;
  }

  static listing(agentManager, router) {
    const agents = agentManager && typeof agentManager.listAgents === 'function' ? agentManager.listAgents() : [];
    const defaultRef = TerminalModels.defaultRef(router);
    const rows = agents.map((a) => TerminalAgents._row(agentManager, a, defaultRef, router));
    return { agents: rows, defaultModel: defaultRef, defaultModelLabel: TerminalModels.nameOf(router, defaultRef) };
  }

  static _row(agentManager, a, defaultRef, router) {
    const turn = TerminalAgents.turnOf(agentManager, a.id);
    const model = (turn && turn.modelRef) || defaultRef;
    return {
      id: a.id,
      name: a.name,
      description: a.description || '',
      model,
      modelLabel: TerminalModels.nameOf(router, model),
      tools: turn && Array.isArray(turn.allowedTools) ? turn.allowedTools.length : 0,
      kbDocs: a.kbDocs || 0,
    };
  }
}

module.exports = TerminalAgents;
