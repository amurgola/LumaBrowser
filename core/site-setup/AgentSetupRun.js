const SiteSetupRun = require('./SiteSetupRun');
const SiteSetupPrompt = require('./SiteSetupPrompt');
const SetupActivityText = require('./SetupActivityText');

class AgentSetupRun extends SiteSetupRun {
  static MODE_ID = 'site-setup';
  static TAKEOVER_TOOL = 'ask_user_takeover';
  static DEFAULT_QUESTION = 'Do what the page asks, then say you are there.';
  static NOT_TAKEN = 'That did not work. Try again.';
  static DEFAULT_DONE = 'The setup is done.';
  static NOT_READY = 'The chat is not ready yet. Try again in a moment.';

  constructor({ offer, tab, report, getRouter, model, plan }) {
    super({ offer, tab, report });
    this._getRouter = getRouter;
    this._model = model;
    this._plan = plan || { steps: [] };
    this._spec = null;
    this._conversationId = null;
    this._text = '';
    this._waitingForUser = false;
    this._question = '';
    this._settle = null;
  }

  get conversationId() {
    return this._conversationId;
  }

  async start() {
    this._running('Starting');
    try {
      this._spec = AgentSetupRun._spec(await this.offer.agent(this.tab));
      const router = this._requireRouter();
      this._conversationId = this._createConversation(router.chatStore);
      const finished = new Promise((resolve) => { this._settle = resolve; });
      const accepted = await router.chat(this._turnRequest());
      if (accepted && accepted.success === false) this._fail(accepted.error);
      else await finished;
    } catch (err) {
      this._fail(SiteSetupRun.errorText(err));
    }
    this._discardConversation();
  }

  turn() {
    const tools = this._spec.tools;
    return {
      systemPrompt: SiteSetupPrompt.build({
        label: this.offer.label, source: this.offer.source, url: this.tab.url, steps: this._plan.steps, instructions: this._spec.instructions,
      }),
      tools: tools.map(({ activity, ...tool }) => tool),
      toolNames: tools.map((tool) => tool.name),
      withheld: this._spec.withhold,
    };
  }

  stop() {
    if (this.ended) return;
    this._abortTurn();
    this._fail('Stopped.');
    this._settled();
  }

  answer(action, text = '') {
    if (!this._waitingForUser || this.ended) return false;
    if (action === 'stop') { this.stop(); return true; }
    if (action === 'submit') return this._takeText(String(text || '').trim());
    const router = this._router();
    return !!(router && typeof router.respondTakeover === 'function' && router.respondTakeover('continue'));
  }

  onEvent(type, payload) {
    const p = payload || {};
    if (this.ended) return;
    if (type === 'delta') this._text += String(p.text || '');
    else if (type === 'rollback') this._text = this._text.slice(0, Math.max(0, this._text.length - (Number(p.chars) || 0)));
    else if (type === 'tool') this._onTool(p);
    else if (type === 'error') this._closeWith(() => this._fail(p.message));
    else if (type === 'done') this._closeWith(() => (p.aborted ? this._fail('Stopped.') : this._finish(this._text || AgentSetupRun.DEFAULT_DONE)));
  }

  _onTool(p) {
    if (!p.tool || p.phase !== 'run') {
      if (p.tool === AgentSetupRun.TAKEOVER_TOOL && p.phase === 'done') this._resume();
      return;
    }
    this._text = '';
    if (p.tool === AgentSetupRun.TAKEOVER_TOOL) this._askUser(p.params);
    else this._running(SetupActivityText.forCall(p.tool, p.params, this._spec.tools));
  }

  _askUser(params) {
    this._waitingForUser = true;
    this._question = SiteSetupRun.clip((params && params.reason) || AgentSetupRun.DEFAULT_QUESTION);
    this._reportQuestion();
  }

  _reportQuestion(problem = '') {
    const input = this._spec.input;
    this._report({
      phase: 'needs-user', question: this._question, message: SiteSetupRun.clip(problem), activity: '',
      input: input ? { label: input.label, placeholder: input.placeholder } : null,
    });
  }

  _takeText(text) {
    const input = this._spec.input;
    if (!input || !text) return false;
    Promise.resolve()
      .then(() => input.handler(text, this.tab))
      .catch((err) => ({ success: false, error: SiteSetupRun.errorText(err) }))
      .then((result) => this._onTextTaken(result || {}));
    return true;
  }

  _onTextTaken(result) {
    if (this.ended || !this._waitingForUser) return;
    if (!result.success) { this._reportQuestion(result.error || AgentSetupRun.NOT_TAKEN); return; }
    this._closeWith(() => this._finish(result.message || AgentSetupRun.DEFAULT_DONE));
    this._abortTurn();
  }

  _resume() {
    this._waitingForUser = false;
    this._running(SetupActivityText.READING);
  }

  _closeWith(end) {
    this._waitingForUser = false;
    end();
    this._settled();
  }

  _settled() {
    if (this._settle) this._settle();
    this._settle = null;
  }

  _turnRequest() {
    const content = SiteSetupPrompt.START_MESSAGE;
    return {
      conversationId: this._conversationId,
      modelRef: this._model.ref,
      messages: [{ role: 'user', content }],
      userMessage: content,
      agent: true,
      tools: true,
      choicesEnabled: false,
      send: (type, payload) => this.onEvent(type, payload),
    };
  }

  _createConversation(store) {
    const conversation = store.createConversation({
      title: `Setup: ${this.offer.label}`, modelRef: this._model.ref, toolsEnabled: true, choicesEnabled: false, mode: AgentSetupRun.MODE_ID, hidden: true,
    });
    store.setMeta(conversation.id, { mode: AgentSetupRun.MODE_ID, data: { offerId: this.offer.id, tabId: this.tab.id } });
    return conversation.id;
  }

  _discardConversation() {
    const router = this._router();
    const id = this._conversationId;
    this._conversationId = null;
    if (!id || !router || !router.chatStore) return;
    try { router.chatStore.deleteConversation(id); } catch (_) {}
  }

  _abortTurn() {
    const router = this._router();
    try { if (router && typeof router.abort === 'function') router.abort(); } catch (_) {}
  }

  _requireRouter() {
    const router = this._router();
    if (!router || typeof router.chat !== 'function' || !router.chatStore) throw new Error(AgentSetupRun.NOT_READY);
    return router;
  }

  _router() {
    try { return this._getRouter(); } catch (_) { return null; }
  }

  static _spec(spec) {
    const given = spec || {};
    const tools = (Array.isArray(given.tools) ? given.tools : []).filter((tool) => tool && tool.name && typeof tool.handler === 'function');
    const withhold = (Array.isArray(given.withhold) ? given.withhold : []).map(String);
    return { instructions: String(given.instructions || ''), tools, withhold, input: AgentSetupRun._input(given.input) };
  }

  static _input(input) {
    if (!input || typeof input.handler !== 'function') return null;
    return { label: String(input.label || ''), placeholder: String(input.placeholder || ''), handler: input.handler };
  }
}

module.exports = AgentSetupRun;
