const ChatModelRef = require('./ChatModelRef');
const ChatModeRegistry = require('../ChatModeRegistry');
const ChatStyleDocs = require('./ChatStyleDocs');
const DocsSourceGrant = require('./DocsSourceGrant');
const EmptyReplyRetry = require('./EmptyReplyRetry');
const MemoryGrant = require('../../../memory/MemoryGrant');
const MessageImages = require('./MessageImages');
const ModeTurnMessages = require('./ModeTurnMessages');
const TurnStream = require('./TurnStream');

class ChatTurn {
  constructor(deps) {
    this._d = deps;
    this._args = null;
    this._selectedRef = null;
    this._modelRef = null;
    this._modelOverrides = {};
    this._temperature = undefined;
    this._agentMode = false;
    this._docsGrant = null;
    this._memoryGrant = null;
    this._convId = null;
    this._titleAtStart = null;
    this._mode = { descriptor: null, turn: null };
    this._stream = null;
    this._early = new AbortController();
    this._slot = null;
  }

  async run(args) {
    const invalid = ChatTurn._validate(args);
    if (invalid) return invalid;
    try { this._setup(args); } catch (err) { return { success: false, error: err.message }; }
    if (!args.nested) this._supersedePrevious();
    const opened = this._openConversation();
    if (opened.error) return { success: false, error: opened.error };
    const { choicesOn: wanted, userRow, userArtifacts, userRegions, images } = this._persistUserSide();
    this._userMessageId = userRow ? userRow.id : null;
    this._trackEarly();
    let runMessages = await this._applyMode();
    this._memoryGrant = MemoryGrant.forTurn(this._d.getMemory ? this._d.getMemory() : null, this._memoryOn());
    const choicesOn = wanted && ChatModeRegistry.allowsChoices(this._mode.descriptor);
    const asst = this._addPlaceholder();
    if (!asst) return { success: false, error: 'Message to regenerate was not found.' };
    this._announce(asst, userRow, userArtifacts, userRegions);
    this._openStream(asst);
    if (this._early.signal.aborted) return this._stoppedEarly(asst);
    runMessages = await this._d.compaction.maybeCompact(runMessages, this._modelRef, this._mode.turn, this._stream.hooks, this._convId);
    runMessages = this._withStyleDocs(runMessages, choicesOn);
    runMessages = await this._withDocsSource(runMessages);
    runMessages = this._withMemory(runMessages);
    return this._dispatch(asst, runMessages, images, choicesOn);
  }

  static _validate(args) {
    if (!Array.isArray(args.messages) || args.messages.length === 0) return { success: false, error: 'messages is required' };
    if (!args.modelRef) return { success: false, error: 'modelRef is required' };
    return null;
  }

  _setup(args) {
    this._args = args;
    this._useModel(args.modelRef);
    this._agentMode = !!args.agent;
    this._temperature = args.temperature;
    this._docsGrant = DocsSourceGrant.forTurn(this._d.getDocs ? this._d.getDocs() : null, args.docsSource);
  }

  _useModel(selectedRef) {
    const settings = this._d.modelSettings;
    const target = settings ? settings.resolve(selectedRef) : { ref: selectedRef, settings: {} };
    this._selectedRef = selectedRef;
    this._modelRef = target.ref;
    this._modelOverrides = target.settings || {};
  }

  _supersedePrevious() {
    this._d.inFlight.abort();
    this._d.reclaimer.cancelPending();
  }

  _trackEarly() {
    const abort = () => { try { this._early.abort(); } catch (_) {} };
    if (this._args.nested) { ChatTurn._abortOn(this._args.nested.signal, abort); return; }
    this._slot = { abort };
    this._d.inFlight.begin(this._slot, false);
  }

  _stoppedEarly(asst) {
    this._stream.abort(null);
    return { success: true, conversationId: this._convId, assistantMessageId: asst.id, aborted: true };
  }

  _openConversation() {
    const a = this._args;
    const opened = this._d.conversation.open({
      conversationId: a.conversationId,
      regenerateMessageId: a.regenerateMessageId,
      editMessageId: a.editMessageId,
      userMessage: a.userMessage,
      messages: a.messages,
      modelRef: this._selectedRef,
      agentMode: this._agentMode,
      disabledTools: a.disabledTools,
      choicesEnabled: a.choicesEnabled,
      background: a.background,
    });
    if (opened.convId) this._convId = opened.convId;
    if (opened.convId) this._titleAtStart = this._currentTitle();
    return opened;
  }

  _currentTitle() {
    try {
      const conversation = this._d.chatStore.getConversation(this._convId);
      return conversation ? conversation.title : null;
    } catch (_) {
      return null;
    }
  }

  _titleAfterTurn() {
    if (!this._d.titles || this._args.autoTitle === false) return;
    this._d.titles.afterTurn({ conversationId: this._convId, titleAtStart: this._titleAtStart });
  }

  _persistUserSide() {
    const a = this._args;
    const conversation = this._d.conversation;
    conversation.syncTools(this._convId, this._agentMode);
    conversation.rememberDocsSource(this._convId, a.docsSource);
    conversation.rememberMemory(this._convId, a.memory);
    conversation.rememberMediaModels(this._convId, a.mediaModels);
    const choicesOn = conversation.resolveChoices(this._convId, a.choicesEnabled);
    const images = MessageImages.imagesOf(a.attachments);
    const userRow = conversation.addUserMessage(this._convId, a.userMessage, this._modelRef, !!a.regenerateMessageId, a.editMessageId, a.userNotice || null);
    const userArtifacts = this._d.attachments.persist(images, this._convId, userRow);
    const userRegions = this._userRegions(a.attachments, images, userArtifacts, userRow);
    if (a.userNotice) conversation.pinModel(this._convId, this._selectedRef);
    else conversation.rememberModel(this._convId, this._selectedRef);
    return { choicesOn, userRow, userArtifacts, userRegions, images };
  }

  _userRegions(attachments, images, artifacts, userRow) {
    const recorder = this._d.regions;
    if (!recorder || !Array.isArray(attachments)) return [];
    return recorder.record({ attachments, images, artifacts, userRow });
  }

  async _applyMode() {
    this._mode = await this._d.modes.resolve({
      conversationId: this._convId, messages: this._args.messages, modelRef: this._modelRef,
      contextWindow: this._d.contextWindow.forRef(this._modelRef),
      signal: this._early.signal,
    });
    const turn = this._mode.turn;
    if (!turn) return this._args.messages;
    if (turn.agent && !this._agentMode) {
      this._agentMode = true;
      this._d.conversation.syncTools(this._convId, true);
    }
    if (typeof turn.temperature === 'number' && this._temperature == null) this._temperature = turn.temperature;
    if (turn.modelRef && typeof turn.modelRef === 'string' && turn.modelRef !== this._selectedRef) this._pinModeModel(turn.modelRef);
    return ModeTurnMessages.apply(turn, this._args.messages, { prependSystem: !this._agentMode });
  }

  _withModeSamplers(extra) {
    const samplers = this._mode.turn && this._mode.turn.samplers;
    if (!samplers || typeof samplers !== 'object') return extra;
    return { ...(extra || {}), samplerOverrides: { ...samplers } };
  }

  _pinModeModel(ref) {
    try { this._useModel(ref); } catch (_) { return; }
    this._d.conversation.pinModel(this._convId, this._selectedRef);
  }

  _addPlaceholder() {
    const store = this._d.chatStore;
    let variant = { group: null, createdAt: null, parentId: undefined };
    if (this._args.regenerateMessageId) {
      const v = store.startVariant(this._args.regenerateMessageId);
      if (!v) return null;
      variant = { group: v.group, createdAt: v.createdAt, parentId: v.parentId };
    }
    return store.addMessage({
      conversationId: this._convId,
      role: 'assistant',
      content: '',
      reasoning: '',
      modelRef: this._modelRef,
      provider: ChatModelRef.providerTag(this._modelRef),
      variantGroup: variant.group,
      variantActive: 1,
      createdAt: variant.createdAt,
      parentId: variant.parentId,
    });
  }

  _announce(asst, userRow, userArtifacts, userRegions = []) {
    this._args.send('meta', {
      conversationId: this._convId,
      assistantMessageId: asst.id,
      userMessageId: userRow ? userRow.id : undefined,
      userArtifacts: userArtifacts.length ? userArtifacts : undefined,
      userRegions: userRegions.length ? userRegions : undefined,
    });
  }

  _openStream(asst) {
    const { send } = this._args;
    const descriptor = this._mode.descriptor;
    this._stream = new TurnStream({
      chatStore: this._d.chatStore,
      send,
      conversationId: this._convId,
      assistantMessageId: asst.id,
      contextWindow: this._d.contextWindow.forRef(this._modelRef),
      speculation: () => (this._d.speculation ? this._d.speculation.forRef(this._modelRef) : null),
      onSettled: () => { if (!this._args.nested) this._d.inFlight.clear(this._slot); },
      react: (content, aborted) => this._d.reaction.run(descriptor, {
        content, conversationId: this._convId, assistantMessageId: asst.id, send, aborted,
      }),
      onCompleted: () => this._titleAfterTurn(),
    });
  }

  _withStyleDocs(messages, choicesOn) {
    if (this._agentMode) return messages;
    return ChatStyleDocs.plainTurn(messages, {
      plainPrompt: this._d.plainPrompt || null, inMode: !!this._mode.turn, choicesOn, voiceOn: this._args.voice === true,
    });
  }

  async _withDocsSource(messages) {
    if (this._agentMode || !this._docsGrant) return messages;
    try {
      return await this._docsGrant.prepass(messages);
    } catch (_) {
      return messages;
    }
  }

  _memoryOn() {
    const a = this._args;
    if (a.evalOverrides || a.withoutMemory === true) return false;
    if (this._mode.turn && this._mode.turn.memory === true) return true;
    return typeof a.memory === 'boolean' ? a.memory : this._d.conversation.memoryOf(this._convId);
  }

  _withMemory(messages) {
    if (this._agentMode || !this._memoryGrant) return messages;
    return ChatStyleDocs.appendToSystemHead(messages, this._memoryGrant.plainDoc);
  }

  async _dispatch(asst, messages, images, choicesOn) {
    const a = this._args;
    const dial = this._d.thinking.resolve({
      modelRef: this._modelRef, messages, conversationId: this._convId, noThink: a.noThink,
      reasoningEffort: a.reasoningEffort || (this._mode.turn && this._mode.turn.reasoningEffort) || undefined,
      agentMode: this._agentMode, evalOverrides: a.evalOverrides || null,
      modelEffort: this._modelOverrides.reasoningEffort,
    });
    try {
      const handle = this._agentMode
        ? this._dispatchAgent(asst, dial, images, choicesOn)
        : await this._dispatchPlain(asst, dial, images);
      this._track(handle);
      return { success: true, conversationId: this._convId, assistantMessageId: asst.id };
    } catch (err) {
      const { message, hints } = this._stream.fail(err);
      return { success: false, error: message, ...hints, conversationId: this._convId, assistantMessageId: asst.id };
    }
  }

  _dispatchAgent(asst, dial, images, choicesOn) {
    const a = this._args;
    return this._d.agentDispatch.run({
      modelRef: this._modelRef,
      messages: dial.messages,
      temperature: this._temperature,
      convId: this._convId,
      asstId: asst.id,
      userMessageId: this._userMessageId,
      userText: typeof a.userMessage === 'string' ? a.userMessage : null,
      hooks: this._stream.hooks,
      modeTurn: this._mode.turn,
      images,
      llmExtra: this._withSettingsRef(this._withModeSamplers(dial.agentExtra)),
      choicesOn,
      voiceOn: a.voice === true,
      docsGrant: this._docsGrant,
      memoryGrant: this._memoryGrant,
      evalOverrides: a.evalOverrides || null,
      approvalOverride: a.approvalOverride || null,
      runApprovals: a.runApprovals || null,
      modelBudget: ChatTurn._modelBudget(this._modelOverrides),
    });
  }

  static _modelBudget(overrides) {
    const o = overrides || {};
    const out = {};
    if (typeof o.maxParallelToolCalls === 'number') out.maxParallelToolCalls = o.maxParallelToolCalls;
    if (typeof o.agentTimeoutMinutes === 'number') out.userTimeoutMs = o.agentTimeoutMinutes * 60 * 1000;
    if (typeof o.agentMaxIterations === 'number') out.userMaxIterations = o.agentMaxIterations;
    return Object.keys(out).length ? out : null;
  }

  _dispatchPlain(asst, dial, images) {
    const trace = { conversationId: this._convId, turnId: asst.id, callType: 'chat' };
    const extra = { ...(this._withSettingsRef(this._withModeSamplers(dial.plainExtra)) || {}), trace };
    const stream = this._stream;
    return new EmptyReplyRetry({
      send: (hooks) => this._d.dispatcher.dispatch(this._modelRef, dial.messages, this._temperature, hooks, images, null, extra),
      hooks: stream.hooks,
      isFinished: () => stream.finished,
    }).start();
  }

  _withSettingsRef(extra) {
    if (this._selectedRef === this._modelRef) return extra;
    return { ...(extra || {}), settingsRef: this._selectedRef };
  }

  _track(handle) {
    if (this._stream.finished) return;
    const stream = this._stream;
    if (this._args.nested) {
      ChatTurn._abortOn(this._args.nested.signal, () => stream.abort(handle));
      return;
    }
    this._slot = { abort: () => stream.abort(handle) };
    this._d.inFlight.begin(this._slot, ChatModelRef.isLocal(this._modelRef));
  }

  static _abortOn(signal, abort) {
    if (!signal) return;
    if (signal.aborted) { abort(); return; }
    signal.addEventListener('abort', abort, { once: true });
  }
}

module.exports = ChatTurn;
