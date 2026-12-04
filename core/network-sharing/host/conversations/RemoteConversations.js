const ConversationActions = require('../../../llm-server/ipc/ConversationActions');
const RemoteConversationPolicy = require('./RemoteConversationPolicy');
const ConversationVisibility = require('./ConversationVisibility');

class RemoteConversations {
  static UNAVAILABLE = 'Conversations are not available on the host yet.';

  constructor({ getChatStore, getChatRouter = () => null, deleteConversation = null, deleteArtifact = null }) {
    this._getChatStore = getChatStore;
    this._getChatRouter = getChatRouter;
    this._deleteConversation = deleteConversation;
    this._deleteArtifact = deleteArtifact;
    this._actions = new ConversationActions({ get chatStore() { return getChatStore(); } });
    this._handlers = this._buildHandlers();
  }

  async invoke(method, args) {
    const decision = RemoteConversationPolicy.decide(method);
    if (!decision.allowed) return RemoteConversations._refusal(decision.reason);
    const store = this.chatStore();
    if (!store) return RemoteConversations._refusal(RemoteConversations.UNAVAILABLE);
    const list = Array.isArray(args) ? args.slice(0, decision.arity) : [];
    if (!this._targetVisible(decision.target, list[0], store)) return RemoteConversations._refusal(ConversationVisibility.NOT_FOUND);
    try {
      return RemoteConversations._enveloped(await this._handlers[method](...list));
    } catch (err) {
      return { success: false, error: (err && err.message) || String(err) };
    }
  }

  chatStore() {
    try { return this._getChatStore() || null; } catch (_) { return null; }
  }

  chatRouter() {
    try { return this._getChatRouter() || null; } catch (_) { return null; }
  }

  isVisible(conversationId) {
    const store = this.chatStore();
    return !!(store && ConversationVisibility.isVisible(store.getConversation(conversationId)));
  }

  isHidden(conversationId) {
    const store = this.chatStore();
    const conversation = store ? store.getConversation(conversationId) : null;
    return !!(conversation && conversation.hidden);
  }

  _buildHandlers() {
    const a = this._actions;
    return {
      list: (opts) => a.list(ConversationVisibility.listOptions(opts)),
      search: (q, opts) => a.search(String(q || ''), ConversationVisibility.listOptions(opts)),
      create: (data) => this._create(data),
      get: (id) => a.get(id),
      messages: (id) => a.messages(id),
      rename: (id, title) => a.rename(id, title),
      delete: (id) => this._delete(id),
      archive: (id, archived) => a.archive(id, !!archived),
      pin: (id, pinned) => a.pin(id, !!pinned),
      autotitle: (id) => this._autotitle(id),
      setTools: (id, enabled) => a.setTools(id, enabled),
      setReasoningEffort: (id, position) => a.setReasoningEffort(id, position),
      clearMessages: (id) => a.clearMessages(id),
      artifacts: (id) => this._artifacts(id),
      'meta.get': (id) => a.getMeta(id),
      'meta.set': (id, patch) => this._setMeta(id, patch),
      variants: (group) => a.variants(group),
      setVariant: (messageId) => a.setVariant(messageId),
      updateMessage: (messageId, patch) => a.updateMessage(messageId, patch),
      deleteMessage: (messageId) => a.deleteMessage(messageId),
      'artifact.delete': (id) => this._deleteOneArtifact(id),
    };
  }

  _targetVisible(target, id, store) {
    const T = RemoteConversationPolicy.TARGET;
    if (target === T.NONE) return true;
    if (typeof id !== 'string' || !id) return false;
    if (target === T.CONVERSATION) return ConversationVisibility.isVisible(store.getConversation(id));
    if (target === T.MESSAGE) return !!ConversationVisibility.conversationOfMessage(store, id);
    if (target === T.ARTIFACT) return this._artifactVisible(id, store);
    return false;
  }

  _artifactVisible(id, store) {
    const router = this.chatRouter();
    const artifact = router && typeof router.getArtifact === 'function' ? router.getArtifact(id) : null;
    return !!(artifact && artifact.conversationId && ConversationVisibility.isVisible(store.getConversation(artifact.conversationId)));
  }

  _create(data) {
    const d = data && typeof data === 'object' ? data : {};
    const mode = ConversationVisibility.isContinuableMode(d.mode) ? (d.mode || 'chat') : 'chat';
    return this._actions.create({ title: typeof d.title === 'string' ? d.title : undefined, mode });
  }

  _delete(id) {
    if (typeof this._deleteConversation === 'function') return this._deleteConversation(id);
    return { success: this.chatStore().deleteConversation(id) };
  }

  _autotitle(id) {
    const router = this.chatRouter();
    if (!router || typeof router.generateTitle !== 'function') return { success: true };
    return router.generateTitle(id);
  }

  _artifacts(id) {
    const router = this.chatRouter();
    const rows = router && typeof router.listConversationArtifacts === 'function' ? router.listConversationArtifacts(id) : [];
    return { artifacts: (rows || []).map(({ url, content, ...summary }) => summary) };
  }

  _setMeta(id, patch) {
    const conversation = this.chatStore().getConversation(id);
    if (!ConversationVisibility.canContinue(conversation)) return { success: false, error: ConversationVisibility.CONTINUE_ON_HOST };
    const p = patch && typeof patch === 'object' ? patch : {};
    if (p.mode != null && !ConversationVisibility.isContinuableMode(p.mode)) return { success: false, error: ConversationVisibility.CONTINUE_ON_HOST };
    return this._actions.setMeta(id, { mode: p.mode || undefined, data: p.data });
  }

  _deleteOneArtifact(id) {
    if (typeof this._deleteArtifact !== 'function') return { success: false, error: RemoteConversationPolicy.NOT_REMOTE };
    return this._deleteArtifact(id);
  }

  static _enveloped(result) {
    if (result == null) return { success: true };
    if (typeof result === 'object' && Object.prototype.hasOwnProperty.call(result, 'success')) return result;
    return { success: true, ...result };
  }

  static _refusal(reason) {
    return { success: false, error: reason, refused: true };
  }
}

module.exports = RemoteConversations;
