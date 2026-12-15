const CapturedBridgeRun = require('../../core/llm-server/chat/schedulers/CapturedBridgeRun');
const AgentToolCatalog = require('../../core/llm-service/AgentToolCatalog');
const ExtensionGlobals = require('../../core/shell/extensions/ExtensionGlobals');

class AiChatBridgeRunner {
  static NAVIGATOR_SLOT = 'ai-chat.navigator';
  static MESSAGE_ID_PREFIX = 'ai-chat-run';
  static TEMPERATURE = 0.2;
  static DEFAULT_TIMEOUT_MS = 300000;
  static SETTLE_GRACE_MS = 60000;
  static WITHHELD_TOOLS = ['ai_chat_run'];
  static NOT_READY = 'The LLM chat runtime is not ready yet';

  constructor({ llm = null, getRouter = () => ExtensionGlobals.chatRouter(), Bridge = null } = {}) {
    this._llm = llm;
    this._getRouter = getRouter;
    this._Bridge = Bridge;
    this._bridge = null;
  }

  async run(options = {}) {
    const router = this._getRouter();
    const deps = router && typeof router.getAgentDeps === 'function' ? router.getAgentDeps() : null;
    if (!router || !deps) return AiChatBridgeRunner._failure(AiChatBridgeRunner.NOT_READY);
    const timeout = Number(options.timeout) > 0 ? Number(options.timeout) : AiChatBridgeRunner.DEFAULT_TIMEOUT_MS;
    const capture = new CapturedBridgeRun({ timeoutMs: timeout + AiChatBridgeRunner.SETTLE_GRACE_MS });
    const captured = await capture.run(this._bridgeFor(router), this._bridgeOptions(options, router, deps, timeout));
    return AiChatBridgeRunner._result(captured);
  }

  _bridgeOptions(options, router, deps, timeout) {
    return {
      modelRef: this._modelRef(router),
      messages: [{ role: 'user', content: options.prompt }],
      temperature: AiChatBridgeRunner.TEMPERATURE,
      conversationId: null,
      assistantMessageId: `${AiChatBridgeRunner.MESSAGE_ID_PREFIX}-${Date.now()}`,
      deps,
      priorMessages: [],
      images: [],
      allowedTools: this._allowedTools(options.tools, router, deps),
      modeSystemPrompt: options.systemPromptAppend || null,
      pinnedTabId: options.tabId != null && Number.isFinite(Number(options.tabId)) ? Number(options.tabId) : null,
      keepTabs: options.autoCloseTab === false,
      includeScreenshot: !!options.includeScreenshot,
      agentBudget: { userMaxIterations: options.maxIterations, userTimeoutMs: timeout },
    };
  }

  _modelRef(router) {
    const picked = this._navigatorModelRef();
    if (picked) return picked;
    return typeof router.resolveModelRef === 'function' ? router.resolveModelRef(null) : null;
  }

  _navigatorModelRef() {
    if (!this._llm || typeof this._llm.getSlotConfig !== 'function') return null;
    let config = null;
    try { config = this._llm.getSlotConfig(AiChatBridgeRunner.NAVIGATOR_SLOT); } catch (_) { config = null; }
    if (!config || config.explicit !== true || !config.provider || !config.model) return null;
    return `${config.provider}::${config.model}`;
  }

  _allowedTools(requested, router, deps) {
    const policy = typeof router.resolveAllowedTools === 'function' ? router.resolveAllowedTools(null, deps) : null;
    const base = Array.isArray(policy) ? policy : AgentToolCatalog.getAllToolNames(deps.mcpAggregator);
    const narrowed = Array.isArray(requested) ? base.filter((name) => requested.includes(name)) : base;
    return narrowed.filter((name) => !AiChatBridgeRunner.WITHHELD_TOOLS.includes(name));
  }

  _bridgeFor(router) {
    if (!this._bridge) {
      const Bridge = this._Bridge || require('../../core/llm-server/chat/AgentChatBridge');
      this._bridge = new Bridge({ router });
    }
    return this._bridge;
  }

  static _result({ finalResponse, error, runResult }) {
    const errorText = error ? error.message || String(error) : null;
    if (!runResult) return { ...AiChatBridgeRunner._failure(errorText), finalResponse: finalResponse || '' };
    return { ...runResult, error: errorText || runResult.error || null };
  }

  static _failure(error) {
    return { finalResponse: '', toolCalls: [], steps: [], iterations: 0, error };
  }
}

module.exports = AiChatBridgeRunner;
