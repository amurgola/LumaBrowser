const TerminalAgents = require('./TerminalAgents');
const TerminalModels = require('./TerminalModels');

class SessionModel {
  static PINNED = 'model-pinned';
  static UNKNOWN = 'no-such-model';

  constructor({ getRouter, getAgentManager }) {
    this._getRouter = getRouter;
    this._getAgentManager = getAgentManager;
    this.ref = null;
    this.choice = null;
    this.agent = null;
  }

  open(agent, storedChoice) {
    this.agent = agent || null;
    if (storedChoice) this.choice = storedChoice;
    this.ref = null;
    this.follow();
    return this.ref;
  }

  follow() {
    const next = this._resolve();
    if (!next || next === this.ref) return false;
    this.ref = next;
    return true;
  }

  choose(ref) {
    if (this._pin()) return [SessionModel.PINNED, `${this.agent.name} always answers with its own model. Change it on the agent in LumaBrowser.`];
    if (ref && !TerminalModels.find(this._getRouter(), ref)) return [SessionModel.UNKNOWN, `LumaBrowser has no model ${ref}`];
    this.choice = ref || null;
    this.follow();
    return null;
  }

  state() {
    return {
      model: this.ref,
      modelLabel: TerminalModels.nameOf(this._getRouter(), this.ref),
      modelChosen: this.choice,
      modelPinnedBy: this._pin() ? this.agent.name : null,
    };
  }

  listing() {
    const router = this._getRouter();
    return { models: TerminalModels.rows(router), defaultRef: TerminalModels.defaultRef(router), ...this.state() };
  }

  _resolve() {
    const router = this._getRouter();
    const chosen = this.choice && TerminalModels.find(router, this.choice) ? this.choice : null;
    return this._pin() || chosen || TerminalModels.defaultRef(router);
  }

  _pin() {
    return TerminalAgents.pinOf(this._getAgentManager(), this.agent);
  }
}

module.exports = SessionModel;
