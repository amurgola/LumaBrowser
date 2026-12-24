export default class AgentEditRequest {
  static KEY = 'luma.agentManager.editAgent';

  static EVENT = 'luma-agent-edit';

  static SETUP_HASH = '#setup/agent-manager';

  static ask(agentId, win = window) {
    try { win.sessionStorage.setItem(AgentEditRequest.KEY, String(agentId)); } catch (_) {}
    AgentEditRequest._showAgentsTab(win);
    win.dispatchEvent(new win.CustomEvent(AgentEditRequest.EVENT));
  }

  static take(win = window) {
    try {
      const id = win.sessionStorage.getItem(AgentEditRequest.KEY);
      if (id !== null) win.sessionStorage.removeItem(AgentEditRequest.KEY);
      return id;
    } catch (_) {
      return null;
    }
  }

  static _showAgentsTab(win) {
    if (win.location.hash !== AgentEditRequest.SETUP_HASH) { win.location.hash = AgentEditRequest.SETUP_HASH; return; }
    win.dispatchEvent(new win.Event('hashchange'));
  }
}
