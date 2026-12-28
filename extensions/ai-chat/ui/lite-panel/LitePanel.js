import AiChatMarkup from '../AiChatMarkup.js';
import ChatPanelApi from '../ChatPanelApi.js';
import HostTurns from '../../../../core/llm-server/ui/js/chat/stream/HostTurns.js';
import LiteArtifactCards from './LiteArtifactCards.js';
import LiteChatReducer from './LiteChatReducer.js';
import LiteConfirm from './LiteConfirm.js';
import LiteHistoryList from './LiteHistoryList.js';
import LiteModelPicker from './LiteModelPicker.js';
import LitePanelStyles from './LitePanelStyles.js';
import LitePanelTemplates from './LitePanelTemplates.js';
import LiteServerBadge from './LiteServerBadge.js';
import LiteTaskLine from './LiteTaskLine.js';
import LiteThreadView from './LiteThreadView.js';
import LiteToolsPopover from './LiteToolsPopover.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import RunZoom from './RunZoom.js';

export default class LitePanel {
  static HISTORY_LIMIT = 50;

  constructor(opts = {}) {
    this.api = opts.api || (window.ipcBridge ? ChatPanelApi.build(window.ipcBridge) : null);
    if (!this.api) throw new Error('LitePanel: a chat api (window.ipcBridge) is required');
    this._initState();
    LitePanelStyles.install(document);
    this._bindDom();
    this._mountView();
    this._buildParts(opts);
    this._bindEvents();
    this._subscribe();
    this._loadConversations();
  }

  async checkLlmAvailability() {
    try {
      const res = await this.api.listModels();
      this.models = (res && res.models) || [];
      await this._pickModelRef(res);
      this._view.set(LiteModelPicker.state(this.models, this.modelRef)).flush();
      this._applyServerState(await this._serverState());
      return this.models.length > 0;
    } catch (_) {
      this._applyServerState({ status: 'error', configured: this.models.length > 0, model: null, label: 'Could not read the LLM status' });
      return false;
    }
  }

  async showConversation(conversationId, { placeholder } = {}) {
    if (!conversationId || this.state.running) return false;
    if (this.serverState && this.serverState.configured === false) {
      this._openSetup();
      return true;
    }
    await this._loadConversations();
    await this._openConversation(conversationId);
    if (this.state.conversationId !== conversationId) return false;
    if (placeholder) this._view.set({ placeholder }).flush();
    if (!this._view.state.open) this._togglePanel();
    else this._focusInput();
    return true;
  }

  destroy() {
    for (const key of ['_unsubChat', '_unsubState', '_unsubJobs', '_unsubConversations']) {
      if (!this[key]) continue;
      try { this[key](); } catch (_) {}
      this[key] = null;
    }
  }

  _initState() {
    this.state = LiteChatReducer.createInitialState();
    this.thread = [];
    this.models = [];
    this.modelRef = null;
    this._pickedRef = null;
    this.disabledTools = [];
    this.serverState = null;
    this.reqId = null;
    this._conversations = [];
    this._renderQueued = false;
    this._newConversationThisTurn = false;
  }

  _bindDom() {
    this.panel = document.getElementById('aiChatPanel');
    this.toggleBtn = document.getElementById('aiChatToggle');
    this.messagesEl = document.getElementById('aiChatMessages');
  }

  _mountView() {
    this._view = new ResonantView({
      templates: LitePanelTemplates.TEMPLATES,
      state: LitePanel._initialViewState(),
      handlers: this._handlers(),
    });
    this._view.mount(this.panel || LitePanel._detachedPanel());
  }

  static _detachedPanel() {
    const holder = document.createElement('div');
    holder.innerHTML = AiChatMarkup.CHAT_PANEL_HTML;
    return holder.firstElementChild;
  }

  static _initialViewState() {
    return {
      open: false, configured: true, running: false, draft: '', statusText: '', jobsText: '',
      placeholder: AiChatMarkup.INPUT_PLACEHOLDER, noModelPlaceholder: AiChatMarkup.NO_MODEL_PLACEHOLDER,
      modelOptions: [], pickedModel: '', modelsListed: false, toolsOpen: false, toolEntries: [], conversations: [], rows: [],
    };
  }

  _handlers() {
    return {
      send: () => this._onSend(),
      stop: () => this._onStop(),
      close: () => this._closePanel(),
      newConversation: () => this._startNewConversation(),
      deleteConversation: () => this._deleteActiveConversation(),
      openSetup: () => this._openSetup(),
      pickModel: () => this._onModelPicked(),
      inputKey: (item, e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this._onSend(); } },
      toggleTools: (item, e) => { e.stopPropagation(); this._tools.toggle(); },
      toggleTool: (entry) => this._tools.toggled(entry),
      openConversation: (conversation) => this._openConversation(conversation.id),
      openArtifact: (artifact) => LiteArtifactCards.open(this.api, artifact.artifactId),
      answerCard: (button) => this._thread.answer(button),
    };
  }

  _buildParts(opts) {
    this._thread = new LiteThreadView({ view: this._view, messagesEl: this.messagesEl, api: this.api });
    this._tools = new LiteToolsPopover({
      view: this._view,
      api: this.api,
      getDisabled: () => this.disabledTools,
      onToggle: (name, enabled) => this._setToolEnabled(name, enabled),
    });
    this._confirm = new LiteConfirm({ modal: document.getElementById('aiChatConfirmModal') });
    this._badge = new LiteServerBadge({ toggleBtn: this.toggleBtn, stateDot: document.getElementById('aiChatStateDot') });
    this._zoom = new RunZoom({
      tabAPI: opts.tabAPI || window.tabAPI || null,
      getActiveTabId: opts.getActiveTabId || LitePanel._shellActiveTabId,
    });
    this._taskLine = new LiteTaskLine({ view: this._view, api: this.api });
    this._hostTurns = new HostTurns(this._hostTurnSurface(), { isOnScreen: (conversationId) => conversationId === this.state.conversationId });
  }

  _hostTurnSurface() {
    const panel = this;
    return {
      api: this.api,
      state: { get streaming() { return panel.state.running; } },
      sender: { showHostTurn: (opening, requestId) => this._showHostTurn(opening, requestId), trackHostTurn: () => {} },
    };
  }

  _bindEvents() {
    if (this.toggleBtn) this.toggleBtn.addEventListener('click', () => this._togglePanel());
    document.addEventListener('click', (e) => { if (!LitePanel._inToolsWrap(e.target)) this._tools.close(); });
    document.addEventListener('keydown', (e) => this._onEscape(e));
  }

  static _inToolsWrap(target) {
    return !!(target && typeof target.closest === 'function' && target.closest('.ai-chat-tools-wrap'));
  }

  _subscribe() {
    this._unsubChat = this.api.onChatEvent((evt) => this._onChatEvent(evt));
    if (typeof this.api.onState === 'function') this._unsubState = this.api.onState((st) => this._applyServerState(st));
    if (typeof this.api.onConvJobsEvent === 'function') this._unsubJobs = this.api.onConvJobsEvent((ev) => this._onJobEvent(ev));
    const conv = this.api.conv;
    if (conv && typeof conv.onChanged === 'function') {
      this._unsubConversations = conv.onChanged((change) => { if (!change || change.listChanged !== false) this._loadConversations(); });
    }
  }

  _onJobEvent(ev) {
    const type = ev && ev.type;
    if (type === 'turn') { this._hostTurns.follow(ev.payload).catch(() => {}); return; }
    if (type === 'shown') { this._showTaskArtifacts(ev.payload || {}); return; }
    this._taskLine.onEvent(ev, this.state.conversationId);
  }

  _showTaskArtifacts({ conversationId, messageId, artifacts }) {
    if (!conversationId || conversationId !== this.state.conversationId || !Array.isArray(artifacts)) return;
    const entry = this.thread.find((m) => m.id && m.id === messageId);
    if (entry) entry.artifacts = LitePanel._joined(entry.artifacts, artifacts);
    this._thread.addArtifacts(messageId, artifacts);
  }

  static _joined(held, artifacts) {
    const list = Array.isArray(held) ? held.slice() : [];
    for (const artifact of artifacts) if (artifact && artifact.id && !list.some((known) => known.id === artifact.id)) list.push(artifact);
    return list;
  }

  _showHostTurn(opening, requestId) {
    const notice = { ...opening, notice: true };
    this.thread.push(notice);
    this._thread.appendNotice(notice);
    this._newConversationThisTurn = false;
    this.state = LiteChatReducer.startTurn(this.state);
    this.reqId = requestId;
    this._thread.startTurn();
    this._setRunning(true);
  }

  _onEscape(e) {
    if (e.key !== 'Escape') return;
    if (this._tools.isOpen()) this._tools.close();
    else if (this._confirm.isOpen()) this._confirm.hide();
    else if (this._view.state.open) this._closePanel();
  }

  _onModelPicked() {
    const ref = this._view.state.pickedModel || null;
    if (!ref) return;
    this.modelRef = ref;
    this._pickedRef = ref;
    LitePanel._quietly(() => this.api.setLastModelRef(ref));
  }

  _togglePanel() {
    if (!this.panel) return;
    if (this.serverState && this.serverState.configured === false) {
      this._openSetup();
      return;
    }
    const open = !this._view.state.open;
    this._view.set({ open }).flush();
    if (this.toggleBtn) this.toggleBtn.classList.toggle('is-open', open);
    if (open) this._focusInput();
  }

  _closePanel() {
    this._view.set({ open: false }).flush();
    if (this.toggleBtn) this.toggleBtn.classList.remove('is-open');
    this._tools.close();
  }

  _focusInput() {
    const input = document.getElementById('aiChatInput');
    if (input) input.focus();
  }

  _openSetup() {
    LitePanel._quietly(() => this.api.openSetup({ expand: 'models' }));
  }

  _setToolEnabled(name, enabled) {
    const set = new Set(this.disabledTools);
    if (enabled) set.delete(name); else set.add(name);
    this.disabledTools = [...set];
    const convId = this.state.conversationId;
    if (convId && this.api.conv && this.api.conv.setDisabledTools) {
      LitePanel._quietly(() => this.api.conv.setDisabledTools(convId, this.disabledTools));
    }
  }

  async _pickModelRef(res) {
    if (this.models.some((m) => m.ref === this._pickedRef && m.current !== false)) this._pickedRef = null;
    const stands = (ref) => this.models.some((m) => m.ref === ref && (ref === this._pickedRef || !(m.current === false && !m.isProfile)));
    if (this.modelRef && stands(this.modelRef)) return;
    const last = await Promise.resolve(this.api.getLastModelRef()).catch(() => null);
    const lastRef = last && (last.ref || last.modelRef || (typeof last === 'string' ? last : null));
    this.modelRef = (lastRef && stands(lastRef))
      ? lastRef
      : ((res && res.defaultRef) || (this.models[0] && this.models[0].ref) || null);
  }

  async _serverState() {
    let st = null;
    if (typeof this.api.getState === 'function') st = await Promise.resolve(this.api.getState()).catch(() => null);
    if (st && st.success !== false) return st;
    const available = this.models.length > 0;
    return { status: available ? 'ready' : 'off', configured: available, model: this.modelRef, label: available ? 'Ready' : 'No model configured' };
  }

  _applyServerState(st) {
    if (!st || typeof st !== 'object') return;
    this.serverState = st;
    this._badge.paint(st);
    this._renderNotice();
  }

  _renderNotice() {
    this._view.set({ configured: !this.serverState || this.serverState.configured !== false }).flush();
  }

  async _loadConversations() {
    try {
      const res = await this.api.conv.list({ limit: LitePanel.HISTORY_LIMIT });
      this._conversations = (res && res.conversations) || (Array.isArray(res) ? res : []);
      this._renderHistory();
    } catch (err) {
      console.error('[lite-panel] conv.list failed:', err);
    }
  }

  _renderHistory() {
    this._view.set({ conversations: LiteHistoryList.rows(this._conversations, this.state.conversationId) }).flush();
  }

  async _openConversation(conversationId) {
    if (this.state.running) return;
    try {
      const res = await this.api.conv.messages(conversationId);
      const messages = (res && res.messages) || (Array.isArray(res) ? res : []);
      this.thread = messages.map(LitePanel._threadEntry).filter(Boolean);
      this.state = { ...LiteChatReducer.createInitialState(), conversationId };
      this._view.set({ placeholder: AiChatMarkup.INPUT_PLACEHOLDER });
      this._taskLine.refresh(conversationId);
      const conv = this._conversations.find((c) => c.id === conversationId);
      this.disabledTools = (conv && Array.isArray(conv.disabledTools)) ? conv.disabledTools.slice() : [];
      this._showConversation();
    } catch (err) {
      console.error('[lite-panel] conv.messages failed:', err);
    }
  }

  static _threadEntry(m) {
    if (!m) return null;
    if (m.role === 'user' && m.provider === HostTurns.PROVIDER) return { role: 'user', content: m.content || '', id: m.id || null, notice: true, toolCalls: m.toolCalls || null };
    if (m.role === 'user') return m.content ? { role: 'user', content: m.content, id: m.id || null } : null;
    if (m.role !== 'assistant') return null;
    const artifacts = (m.toolCalls && Array.isArray(m.toolCalls.artifacts)) ? m.toolCalls.artifacts : [];
    return (m.content || artifacts.length) ? { role: 'assistant', content: m.content || '', id: m.id || null, artifacts } : null;
  }

  _startNewConversation() {
    if (this.state.running) return;
    this.thread = [];
    this._taskLine.refresh(null);
    this.state = LiteChatReducer.createInitialState();
    this._view.set({ placeholder: AiChatMarkup.INPUT_PLACEHOLDER });
    this.disabledTools = [];
    this._showConversation();
    this._focusInput();
  }

  _showConversation() {
    this._tools.refreshIfOpen();
    this._thread.showThread(this.thread);
    this._renderNotice();
    this._renderHistory();
  }

  _deleteActiveConversation() {
    const id = this.state.conversationId;
    if (!id || this.state.running) return;
    this._confirm.show('Delete this conversation? This cannot be undone.', async () => {
      try {
        await this.api.conv.delete(id);
        this._startNewConversation();
        await this._loadConversations();
      } catch (err) {
        console.error('[lite-panel] conv.delete failed:', err);
      }
    });
  }

  async _onSend() {
    const text = String(this._view.state.draft || '').trim();
    if (!text || this.state.running) return;
    if (!(await this._ensureModel())) return;
    const context = this._pushUserMessage(text);
    this._beginTurn();
    await this._requestTurn(context, text);
  }

  async _ensureModel() {
    if (this.modelRef) return true;
    await this.checkLlmAvailability();
    if (this.modelRef) return true;
    this._setStatus('No model configured. Open the LLM tab to set one up.');
    return false;
  }

  _pushUserMessage(text) {
    this.thread.push({ role: 'user', content: text });
    this._thread.appendMessage('user', text);
    this._view.set({ draft: '' });
    return this.thread.filter((m) => m.content).map((m) => ({ role: m.role, content: m.content }));
  }

  _beginTurn() {
    this._newConversationThisTurn = !this.state.conversationId;
    this.state = LiteChatReducer.startTurn(this.state);
    this.reqId = 'lite-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    this._thread.startTurn();
    this._setRunning(true);
  }

  async _requestTurn(context, text) {
    try {
      const res = await this.api.chat2({
        requestId: this.reqId,
        conversationId: this.state.conversationId || undefined,
        modelRef: this.modelRef,
        messages: context,
        userMessage: text,
        agent: true,
        tools: true,
        disabledTools: this.disabledTools,
      });
      if (res && res.success === false) this._failTurn({ message: res.error || 'request failed', ...res });
    } catch (err) {
      this._failTurn({ message: (err && err.message) || 'request failed' });
    }
  }

  _failTurn(payload) {
    this.state = LiteChatReducer.reduce(this.state, { type: 'error', payload });
    this._finishTurn();
  }

  async _onStop() {
    try { await this.api.chatAbort(); } catch (_) {}
  }

  _onChatEvent(evt) {
    if (!evt) return;
    if (evt.requestId !== this.reqId) this._hostTurns.begin(evt.requestId);
    if (evt.requestId !== this.reqId) return;
    this.state = LiteChatReducer.reduce(this.state, evt);
    this._scheduleRender();
    if (evt.type === 'done' || evt.type === 'error') this._finishTurn();
  }

  _finishTurn() {
    this._setRunning(false);
    this._renderStreaming();
    if (this.state.content) this.thread.push({ role: 'assistant', content: this.state.content, id: this.state.assistantMessageId || null });
    this._refreshHistoryAfterTurn();
  }

  _refreshHistoryAfterTurn() {
    const convId = this.state.conversationId;
    if (!convId || !this._newConversationThisTurn) {
      this._loadConversations();
      return;
    }
    this._newConversationThisTurn = false;
    Promise.resolve(this.api.conv.autotitle(convId))
      .then(() => this._loadConversations())
      .catch(() => this._loadConversations());
  }

  _setRunning(running) {
    this._view.set({ running }).flush();
    this._zoom.set(running);
    if (!running) this._setStatus('');
  }

  _scheduleRender() {
    if (this._renderQueued) return;
    this._renderQueued = true;
    const paint = () => { this._renderQueued = false; this._renderStreaming(); };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(paint);
    else setTimeout(paint, 16);
  }

  _renderStreaming() {
    this._setStatus(this.state.running ? LiteChatReducer.statusLabel(this.state.statusPhase) : '');
    this._thread.renderTurn(this.state);
  }

  _setStatus(text) {
    this._view.set({ statusText: text || '' }).flush();
  }

  static _shellActiveTabId() {
    if (typeof activeTabId !== 'undefined') return activeTabId;
    return typeof window.activeTabId !== 'undefined' ? window.activeTabId : null;
  }

  static _quietly(fn) {
    try { Promise.resolve(fn()).catch(() => {}); } catch (_) {}
  }
}
