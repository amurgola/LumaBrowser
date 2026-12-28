const AgentRunner = require('../../agent/AgentRunner');
const ToolLoopMonitor = require('../ToolLoopMonitor');
const ApprovalPolicy = require('../approval/ApprovalPolicy');
const ConversationMediaModels = require('../router/ConversationMediaModels');
const SilentTab = require('../web-tools/SilentTab');
const WebSession = require('../web-tools/WebSession');
const AgentBudget = require('./AgentBudget');
const BridgeGlobals = require('./BridgeGlobals');
const ConversationCheckpoint = require('./ConversationCheckpoint');
const RunResultSpill = require('./RunResultSpill');
const TabPreviewSession = require('./TabPreviewSession');
const GroupIntent = require('./groups/GroupIntent');
const GroupRouting = require('./groups/GroupRouting');
const RunToolCallParser = require('./parsing/RunToolCallParser');
const ArtifactCatalog = require('./prompt/ArtifactCatalog');
const EditRegionIndex = require('./prompt/EditRegionIndex');
const ImagePromptHint = require('./prompt/ImagePromptHint');
const ManualDelivery = require('./prompt/ManualDelivery');
const SystemPromptAppend = require('./prompt/SystemPromptAppend');
const TurnPrompt = require('./prompt/TurnPrompt');
const VisionHint = require('./prompt/VisionHint');
const DesktopCallRisk = require('../approval/DesktopCallRisk');
const ApprovalCheck = require('./tools/ApprovalCheck');
const BridgeToolbox = require('./tools/BridgeToolbox');
const ChatToolTable = require('./tools/ChatToolTable');
const DetachedToolCalls = require('./tools/DetachedToolCalls');
const NativeToolPlan = require('./tools/NativeToolPlan');
const RunToolSet = require('./tools/RunToolSet');
const ToolCallPipeline = require('./tools/ToolCallPipeline');
const VaultToolsHandler = require('./tools/handlers/VaultToolsHandler');
const ToolDispatch = require('./tools/ToolDispatch');
const TruncationGuard = require('./tools/TruncationGuard');
const YieldingDispatch = require('./tools/YieldingDispatch');
const AgentEventRelay = require('./turn/AgentEventRelay');
const CompletionDriver = require('./turn/CompletionDriver');
const ReasoningRelay = require('./turn/ReasoningRelay');
const ReplyCap = require('./turn/ReplyCap');
const RunControl = require('./turn/RunControl');
const RunHealth = require('./turn/RunHealth');
const RunImages = require('./turn/RunImages');
const StreamMirror = require('./turn/StreamMirror');
const ToolTrace = require('./turn/ToolTrace');
const TurnFinisher = require('./turn/TurnFinisher');

class BridgeRun {
  static IMAGES_GROUP = 'images';

  static DEFAULTS = {
    turnReminder: null, requestReminder: null, stepReminder: null, stepNotices: null, slowCalls: null, finalCheck: null, awaitsLaterResult: null, images: null, allowedTools: null, refreshAllowedTools: null, systemPromptOverride: null,
    extraTools: null, llmExtra: null, noBrowser: false, ctxPerSlot: null, kbScope: null, allowTakeover: false,
    agentBudget: null, shouldAbort: null, nativeHistory: false, nativeToolsOverride: null, promptExperiments: null,
    approvalOverride: null, pinnedTabId: null, approvalTimeoutMs: null, priorMessages: null, modeSystemPrompt: null, systemRole: null,
    approvedTools: null, onRunApproval: null, onRunApprovalUsed: null, userMessageId: null, userText: null,
    withholdTools: null, forGuest: false, conversationMeta: null, includeScreenshot: false, keepTabs: false,
  };

  constructor(host, options) {
    this._host = host;
    this._router = host.router;
    this._o = { ...BridgeRun.DEFAULTS, ...BridgeRun._defined(options) };
    this._hooks = this._o.hooks;
    this.control = new RunControl({ isBridgeAborted: host.isBridgeAborted, shouldAbort: this._o.shouldAbort });
  }

  start() {
    this._preview = TabPreviewSession.forRouter(this._router, this._hooks);
    this._setUpTools();
    this._setUpStreaming();
    this._setUpAgent();
    this._prepareTurn();
    return { abort: () => this.control.stop(), done: this._execute() };
  }

  _setUpTools() {
    const o = this._o;
    this._toolSet = new RunToolSet({
      router: this._router, deps: o.deps, modelRef: o.modelRef, allowedTools: o.allowedTools, extraTools: o.extraTools,
      refreshAllowedTools: o.refreshAllowedTools, kbScope: o.kbScope, conversationId: o.conversationId,
      withholdTools: o.withholdTools,
    });
    this._nativePlan = NativeToolPlan.forRun({ router: this._router, modelRef: o.modelRef, override: o.nativeToolsOverride });
    this._toolSet.groups.nativeTools = this._nativePlan.enabled;
    this._budget = AgentBudget.resolve(o.agentBudget, { nativeTools: this._nativePlan.enabled });
    this._health = new RunHealth();
    this._parser = new RunToolCallParser({ health: this._health, maxMalformedReprompts: AgentBudget.maxMalformedReprompts(this._budget) });
    this._trace = new ToolTrace();
    this._artifacts = [];
    this._toolbox = new BridgeToolbox({ parser: this._parser, guard: this._buildGuard() });
  }

  _buildGuard() {
    const o = this._o;
    const table = new ChatToolTable();
    const ctx = this._toolContext();
    const dispatch = new YieldingDispatch({ dispatch: new ToolDispatch({ table, toolSet: this._toolSet, ctx }), ctx, slowCalls: o.slowCalls });
    const approval = new ApprovalCheck({
      db: this._host.db,
      policy: ApprovalPolicy.resolveRun({
        override: o.approvalOverride,
        setting: this._host.db ? this._host.db.get(ApprovalPolicy.SETTING, 'auto') : 'auto',
        interactive: !!o.allowTakeover,
      }),
      toolSet: this._toolSet,
      interactive: o.allowTakeover,
      hooks: this._hooks,
      wait: this._host.approvalWait,
      timeoutMs: o.approvalTimeoutMs,
      granted: o.approvedTools,
      onGranted: o.onRunApproval,
      onUsed: o.onRunApprovalUsed,
      attention: this._host.approvalAttention || null,
      risk: DesktopCallRisk.assessor(() => BridgeGlobals.desktopService()),
    });
    const loopMonitor = new ToolLoopMonitor({ modeTools: this._toolSet.injected.defs.map((def) => def.name) });
    this._health.watchToolLoop(loopMonitor);
    const vaultCaller = VaultToolsHandler.callerOf({ allowTakeover: this._o.allowTakeover, approvalOverride: this._o.approvalOverride });
    const pipeline = new ToolCallPipeline({ toolSet: this._toolSet, loopMonitor, health: this._health, approval, dispatch, vaultCaller });
    ctx.detached = new DetachedToolCalls({ pipeline, table, toolSet: this._toolSet, ctx });
    return new TruncationGuard({ pipeline, parser: this._parser, toolSet: this._toolSet, router: this._router });
  }

  _toolContext() {
    const o = this._o;
    const browserService = o.deps && o.deps.browserService;
    return {
      conversationId: o.conversationId,
      assistantMessageId: o.assistantMessageId,
      deps: o.deps,
      hooks: this._hooks,
      artifacts: this._artifacts,
      trace: this._trace,
      isAborted: this.control.isAborted,
      ctxPerSlot: o.ctxPerSlot,
      editRegions: EditRegionIndex.collect(o.priorMessages),
      mediaModels: () => this._mediaModels(),
      kbScope: this._toolSet.kbScope,
      webSession: new WebSession(),
      webTabRender: (!o.noBrowser && browserService) ? SilentTab.make(browserService, { isAborted: this.control.isAborted, watcher: this._lookupWatcher() }) : null,
      allowTakeover: !!o.allowTakeover,
      forGuest: !!o.forGuest,
      approvalOverride: o.approvalOverride == null ? null : o.approvalOverride,
      takeoverWait: this._host.takeoverWait,
      takeoverAttention: this._host.takeoverAttention || null,
    };
  }

  _lookupWatcher() {
    if (!this._o.allowTakeover || this._o.pinnedTabId != null) return null;
    return { opened: (tabId) => this._preview.show(tabId), closing: (tabId) => this._preview.release(tabId) };
  }

  _setUpStreaming() {
    const o = this._o;
    this._mirror = new StreamMirror(this._hooks);
    this._images = new RunImages(o.images);
    this._driver = new CompletionDriver({
      router: this._router, modelRef: o.modelRef, temperature: o.temperature, hooks: this._hooks, llmExtra: o.llmExtra,
      conversationId: o.conversationId, assistantMessageId: o.assistantMessageId, turnReminder: o.turnReminder,
      stepReminder: o.stepReminder,
      parallel: this._budget.maxParallelToolCalls > 1, control: this.control, mirror: this._mirror,
      reasoning: new ReasoningRelay(this._hooks), images: this._images, health: this._health,
      replyCap: new ReplyCap(o.ctxPerSlot), parser: this._parser, nativePlan: this._nativePlan, toolSet: this._toolSet,
      onFirstSend: (text) => this._onFirstSend(text),
    });
    this._relay = new AgentEventRelay({
      hooks: this._hooks, mirror: this._mirror, trace: this._trace, images: this._images,
      artifactStore: o.deps && o.deps.artifactStore, artifacts: this._artifacts,
      conversationId: o.conversationId, assistantMessageId: o.assistantMessageId,
      progress: this._host.runProgress || null,
    });
  }

  _setUpAgent() {
    const deps = this._o.deps;
    this._agent = new AgentRunner(
      { browserTools: this._toolbox, sendCompletion: this._driver.sendCompletion },
      { browserService: deps.browserService },
      deps.db,
    );
  }

  _prepareTurn() {
    const o = this._o;
    this._turn = TurnPrompt.from(o.messages, { nativeHistory: o.nativeHistory, sentForms: o.priorMessages });
    this._toolSet.groups.activate(GroupIntent.infer(this._intentText(), this._toolSet.groups.availableKeys));
    this._catalog = ArtifactCatalog.collect(o.priorMessages);
    this._visionHint = VisionHint.forTurn(this._images.count, this._toolSet.visionActive);
  }

  _intentText() {
    return typeof this._o.userText === 'string' && this._o.userText.trim() ? this._o.userText : this._turn.prompt;
  }

  async _execute() {
    let result = null;
    let runError = null;
    try {
      result = await this._runAgent();
    } catch (err) {
      runError = err instanceof Error ? err : new Error(String(err));
    }
    this._reportRunResult(result);
    this._endProgress();
    await this._preview.end().catch(() => {});
    await this._finisher(result).finish({ result, runError });
  }

  async _runAgent() {
    const o = this._o;
    const groups = this._toolSet.groups;
    await new GroupRouting(this._router).route(this._intentText(), (keys) => groups.activate(keys));
    groups.freezePromptKeys();
    const nativeTools = this._nativePlan.enabled;
    this._pendingManuals = groups.pendingManualKeys(ManualDelivery.carriedKeys(groups, this._turn.priorTurns, { nativeTools }));
    const systemPromptAppend = await this._systemPromptAppend();
    const tools = this._toolSet.runToolList({ allowTakeover: o.allowTakeover });
    return this._agent.run({
      prompt: ArtifactCatalog.render(this._catalog)
        + ManualDelivery.render(groups, this._pendingManuals, { nativeTools })
        + this._turn.body()
        + BridgeRun._requestClose(o.requestReminder),
      priorTurns: this._turn.priorTurns,
      resultSpill: RunResultSpill.create(this._router, o.conversationId, o.assistantMessageId),
      conversationId: o.conversationId,
      tabId: o.pinnedTabId != null ? o.pinnedTabId : undefined,
      lazyTab: o.pinnedTabId == null,
      autoCloseTab: false,
      includeScreenshot: !!o.includeScreenshot,
      ...this._budget,
      tools,
      systemPromptAppend,
      systemPromptOverride: o.systemPromptOverride || undefined,
      systemRole: o.systemRole,
      promptExperiments: o.promptExperiments,
      nativeTools: this._nativePlan.enabled,
      nativeToolsTokens: this._nativePlan.estimateTokens(this._toolSet),
      onToolResultEvicted: (evicted) => this._onToolResultEvicted(evicted),
      compactionCarry: (head, recent) => ManualDelivery.carryOver(
        groups, [...groups.active].filter((key) => !groups.promptKeys.has(key)), head, recent, { nativeTools },
      ),
      compactionCheckpoint: (o.nativeHistory && !o.forGuest) ? ConversationCheckpoint.storeFor(this._router && this._router.chatStore, o.conversationId) : null,
      noBrowser: o.noBrowser,
      ctxPerSlot: o.ctxPerSlot,
      carryReasoning: this._carriesReasoning(),
      finalCheck: o.finalCheck,
      awaitsLaterResult: o.awaitsLaterResult,
      stepNotices: o.stepNotices,
      screenshotVision: this._toolSet.visionActive,
      onEvent: this._relay.handle,
      onWorkTab: o.pinnedTabId != null ? null : (tabId) => this._preview.start(tabId),
      shouldAbort: this.control.isAborted,
    });
  }

  _carriesReasoning() {
    const router = this._router;
    if (!router || typeof router.modelCarriesReasoning !== 'function') return true;
    return router.modelCarriesReasoning(this._o.modelRef) !== false;
  }

  static _requestClose(requestReminder) {
    return requestReminder ? `\n\n${requestReminder}` : '';
  }

  _reportRunResult(result) {
    if (!result || !this._hooks || typeof this._hooks.onRunResult !== 'function') return;
    try { this._hooks.onRunResult(result); } catch (_) {}
  }

  _endProgress() {
    const progress = this._host.runProgress;
    if (!progress) return;
    try { progress.end(this._o.conversationId); } catch (_) {}
  }

  _mediaModels() {
    const store = this._o.conversationMeta || (this._router && this._router.chatStore);
    return new ConversationMediaModels(store, this._o.conversationId).usable(BridgeGlobals.imageServerService());
  }

  async _systemPromptAppend() {
    const o = this._o;
    const groups = this._toolSet.groups;
    const imagePromptHint = groups.active.has(BridgeRun.IMAGES_GROUP)
      ? await ImagePromptHint.fetch(BridgeGlobals.imageRouter(), await this._mediaModels())
      : null;
    return SystemPromptAppend.build({
      allows: this._toolSet.allows,
      extTools: this._toolSet.allExtTools,
      groups: groups.available,
      visionHint: this._visionHint,
      modeSystemPrompt: o.modeSystemPrompt,
      activeGroups: groups.promptKeys,
      imagePromptHint,
      takeover: o.allowTakeover,
      nativeTools: this._nativePlan.enabled,
      nativeExclude: this._nativePlan.exclude,
    });
  }

  _onFirstSend(text) {
    const o = this._o;
    const store = this._router && this._router.chatStore;
    if (!store || !o.userMessageId || typeof store.updateMessage !== 'function') return;
    try { store.updateMessage(o.userMessageId, { sentContent: text }); } catch (_) {}
  }

  _onToolResultEvicted({ tool, params }) {
    const hook = this._toolSet.injected.evictionHooks.get(tool);
    if (!hook) return;
    try { hook(params); } catch (_) {}
  }

  _finisher(result) {
    return new TurnFinisher({
      hooks: this._hooks,
      mirror: this._mirror,
      trace: this._trace,
      artifacts: this._artifacts,
      health: this._health,
      groups: this._toolSet.groups,
      isAborted: this.control.isAborted,
      closeWork: () => this._closeWorkTab(result),
    });
  }

  _closeWorkTab(result) {
    if (!result) return;
    const tabIds = this._tabsToClose(result);
    if (!tabIds.length) return;
    const browserService = this._o.deps.browserService;
    for (const tabId of tabIds) Promise.resolve().then(() => browserService.closeTab(tabId)).catch(() => {});
  }

  _tabsToClose(result) {
    if (this._o.keepTabs) return [];
    const tabIds = result.createdTab && result.tabId != null ? [result.tabId] : [];
    if (this._o.allowTakeover || !Array.isArray(result.openedTabIds)) return tabIds;
    return [...tabIds, ...result.openedTabIds.filter((tabId) => !tabIds.includes(tabId))];
  }

  static _defined(options) {
    const out = {};
    for (const [key, value] of Object.entries(options || {})) if (value !== undefined) out[key] = value;
    return out;
  }
}

module.exports = BridgeRun;
