import ComposerView from '../composer/ComposerView.js';

export default class ConversationView {
  static THREAD = '<div class="cm-thread"><div class="cm-thread-foot"></div></div>';

  constructor(ctx) {
    this._ctx = ctx;
  }

  async open(id) {
    const ctx = this._ctx;
    const { state } = ctx;
    this._leaveCurrent();
    const reattach = !!(state.streaming && state.streamMsg && state.streamConvId === id);
    state.activeId = id;
    state.activeTaskId = null;
    state.activeTriggerId = null;
    const msgs = await this._loadMessages(id);
    state.messages = msgs.map((m) => this._toStateMessage(m));
    if (reattach) this._spliceLiveMessage();
    if (!state.streaming) state.firstTurn = false;
    state.lastUsage = ConversationView._lastUsage(msgs);
    const conv = await this._conversation(id);
    this._restoreOptions(conv);
    await this._restoreMode(conv, id);
    await ctx.docs.restore(id);
    await ctx.memory.restore(id);
    await ctx.mediaModels.restore(id);
    this.render(conv ? conv.title : 'Conversation');
    ConversationView._remember(ctx.api, id, conv);
    if (reattach) this._reattachStream();
    this._applyMode();
    ctx.convList.repaintCurrent();
    ctx.codeSurface.report();
    ctx.jobsStrip.refresh().catch(() => {});
    ctx.plan.refresh().catch(() => {});
    ctx.pending.sendNext();
  }

  async showPosted() {
    const { state, els } = this._ctx;
    const id = state.activeId;
    if (!id || (state.streaming && state.streamConvId === id)) return;
    if (state.messages.some((m) => !m.id)) { await this.open(id); return; }
    const stored = await this._loadMessages(id);
    const thread = els.scroll.querySelector('.cm-thread');
    if (state.activeId !== id || !thread) return;
    const known = new Set(state.messages.map((m) => m.id));
    const foot = thread.querySelector('.cm-thread-foot');
    for (const row of stored.filter((m) => m.id && !known.has(m.id))) {
      const message = this._toStateMessage(row);
      state.messages.push(message);
      thread.insertBefore(this._ctx.turns.render(message), foot);
    }
    this._ctx.main.pinBottom();
  }

  static _remember(api, id, conv) {
    if (!api || !api.palette || typeof api.palette.record !== 'function' || (conv && conv.hidden)) return;
    try { api.palette.record({ kind: 'conversation', ref: id, title: (conv && conv.title) || 'Conversation' }); } catch (_) {}
  }

  render(title) {
    const { els, state } = this._ctx;
    this._ctx.main.showTitle(title || 'Conversation');
    this._ctx.main.showArtifactsButton(true);
    this._ctx.artsSidebar.refreshTopbarCount();
    els.scroll.innerHTML = ConversationView.THREAD;
    const thread = els.scroll.querySelector('.cm-thread');
    const foot = thread.querySelector('.cm-thread-foot');
    for (const m of state.messages) thread.insertBefore(this._ctx.turns.render(m), foot);
    els.composerBar.style.display = '';
    els.composerBar.innerHTML = ComposerView.html(false);
    this._ctx.composer.wire(els.composerBar);
    this._ctx.jobsStrip.attach(els.composerBar);
    this._ctx.plan.attach(els.composerBar);
    this._ctx.pending.attach(els.composerBar);
    state.autoScrollPaused = false;
    this._ctx.main.pinBottom();
  }

  rerender(title) {
    this.render(title);
    const { state, modeCtx } = this._ctx;
    if (state.activeMode !== 'chat') modeCtx.callHook('decorateComposer', modeCtx.composerEls(), modeCtx.forHooks());
  }

  newChat() {
    const ctx = this._ctx;
    const { state } = ctx;
    if (state.streaming) return;
    ctx.voice.stopReading();
    if (state.sideMode === 'artifacts') ctx.artsSidebar.returnToChats();
    ctx.theme.clear();
    ctx.launcher.leaveActive();
    state.enterPlainChat();
    state.resetChatOptions(true);
    state.newModesOpen = true;
    ctx.landing.render();
    ctx.convList.render(state.conversations);
  }

  _leaveCurrent() {
    const ctx = this._ctx;
    ctx.launcher.leaveActive();
    ctx.popovers.closeAll();
    ctx.voice.stopReading();
    ctx.panel.close();
    ctx.liveArtifacts.dispose();
    ctx.previewSlot.release();
    ctx.jobsStrip.reset();
    ctx.plan.reset();
  }

  async _conversation(id) {
    const { state, api } = this._ctx;
    const listed = state.conversations.find((c) => c.id === id);
    if (listed || typeof api.conv.get !== 'function') return listed;
    try {
      const r = await api.conv.get(id);
      return (r && r.success && r.conversation) || undefined;
    } catch (_) {
      return undefined;
    }
  }

  async _loadMessages(id) {
    try {
      const r = await this._ctx.api.conv.messages(id);
      return (r && r.success && r.messages) || [];
    } catch (_) {
      return [];
    }
  }

  _toStateMessage(m) {
    const { state } = this._ctx;
    return {
      role: m.role, content: m.content || '', reasoning: m.reasoning || '', error: m.error || '',
      provider: m.provider || null,
      toolCalls: m.toolCalls || null,
      id: m.id || null,
      variantGroup: m.variantGroup || null,
      variantCount: m.variantCount || 0,
      variantIndex: m.variantIndex || 0,
      tokensIn: m.tokensIn != null ? m.tokensIn : null,
      tokensOut: m.tokensOut != null ? m.tokensOut : null,
      timings: m.id && state.timingsByMsgId.has(m.id) ? state.timingsByMsgId.get(m.id) : null,
      _preview: m.id && state.previewByMsgId.has(m.id) ? state.previewByMsgId.get(m.id) : null,
    };
  }

  _spliceLiveMessage() {
    const { state } = this._ctx;
    const live = state.streamMsg;
    const i = live.id ? state.messages.findIndex((m) => m.role === 'assistant' && m.id === live.id) : -1;
    if (i >= 0) state.messages[i] = live;
    else state.messages.push(live);
  }

  static _lastUsage(msgs) {
    const lastA = [...msgs].reverse().find((m) => m.role === 'assistant' && (m.tokensIn || m.tokensOut));
    return lastA ? { in: lastA.tokensIn || 0, out: lastA.tokensOut || 0, window: null } : null;
  }

  _restoreOptions(conv) {
    const { state } = this._ctx;
    if (conv && conv.modelRef && state.models.some((m) => m.ref === conv.modelRef)) state.modelRef = conv.modelRef;
    state.activeMode = (conv && conv.mode) || 'chat';
    state.toolsOn = state.activeMode === 'chat' ? true : !!(conv && conv.toolsEnabled);
    state.disabledTools = (conv && Array.isArray(conv.disabledTools)) ? conv.disabledTools.slice() : [];
    state.choicesEnabled = (conv && conv.choicesEnabled != null) ? !!conv.choicesEnabled : true;
    state.reasoningEffort = (conv && conv.reasoningEffort) || null;
    this._ctx.thinkPill.render();
    this._ctx.thinkPill.syncToModel();
  }

  async _restoreMode(conv, id) {
    const { state, api } = this._ctx;
    state.activeModeDef = null;
    state.activeMeta = null;
    if (!state.activeMode || state.activeMode === 'chat' || !this._ctx.chatExt()) return;
    state.activeModeDef = this._ctx.modeDef(state.activeMode);
    try {
      const r = await api.conv.meta.get(id);
      if (r && r.success) state.activeMeta = r.meta;
    } catch (_) {}
  }

  _reattachStream() {
    const { els, state } = this._ctx;
    const thread = els.scroll.querySelector('.cm-thread');
    const idx = state.messages.indexOf(state.streamMsg);
    const stale = thread && idx >= 0 ? thread.children[idx] : null;
    this._ctx.stream.append({ replace: stale || null });
    this._ctx.composer.setSendStop(true);
    this._ctx.stream.scheduleRender();
  }

  _applyMode() {
    const { state, modeCtx, theme } = this._ctx;
    if (state.activeMode === 'chat') { theme.clear(); this._ctx.reactionHold.onOpen(state.activeId); return; }
    theme.apply();
    modeCtx.callHook('decorateComposer', modeCtx.composerEls(), modeCtx.forHooks());
    modeCtx.callHook('onOpenConversation', state.activeMeta, modeCtx.forHooks());
    this._ctx.reactionHold.onOpen(state.activeId);
  }
}
