const OnDemandService = require('../on-demand/OnDemandService');

class WakeConversations {
  static MODE_ID = 'wake';
  static TITLE_PREFIX = 'Hey Luma: ';
  static TITLE_MAX = 60;

  constructor({ getRouter, modeId = WakeConversations.MODE_ID, log = null } = {}) {
    if (typeof getRouter !== 'function') throw new Error('WakeConversations: getRouter is required');
    this._getRouter = getRouter;
    this.modeId = modeId;
    this._log = typeof log === 'function' ? log : () => {};
    this._turn = null;
  }

  currentModelRef() {
    const router = this._getRouter();
    if (!router || typeof router.listModels !== 'function') return null;
    try {
      return router.listModels().defaultRef || null;
    } catch (_) {
      return null;
    }
  }

  async send({ conversationId = null, text, send } = {}) {
    const router = this._getRouter();
    const content = String(text == null ? '' : text).trim();
    const refusal = this._refusalFor(router, content);
    if (refusal) return refusal;
    const modelRef = this.currentModelRef();
    if (!modelRef) return { ...OnDemandService.ERRORS.noModel };
    const convId = this._conversationFor(router.chatStore, conversationId, modelRef, content);
    const result = await router.chat(this._turnRequest({ router, convId, modelRef, content, send }));
    return { ...result, conversationId: convId };
  }

  abort() {
    if (this._turn) this._turn.abort();
    return { success: true };
  }

  _refusalFor(router, content) {
    if (!router || typeof router.chat !== 'function' || !router.chatStore) return { ...OnDemandService.ERRORS.notReady };
    if (!content) return { ...OnDemandService.ERRORS.empty };
    return null;
  }

  _conversationFor(store, conversationId, modelRef, content) {
    if (conversationId && WakeConversations._exists(store, conversationId)) return conversationId;
    return this._create(store, modelRef, content);
  }

  _create(store, modelRef, content) {
    const conversation = store.createConversation({
      title: WakeConversations.titleFor(content),
      modelRef,
      toolsEnabled: true,
      choicesEnabled: false,
      mode: this.modeId,
      background: true,
    });
    store.setMeta(conversation.id, { mode: this.modeId, data: {} });
    this._log(`conversation ${conversation.id} started`);
    return conversation.id;
  }

  _turnRequest({ router, convId, modelRef, content, send }) {
    this._turn = new AbortController();
    return {
      conversationId: convId,
      modelRef,
      messages: [...WakeConversations._prior(router.chatStore, convId), { role: 'user', content }],
      userMessage: content,
      agent: true,
      tools: true,
      choicesEnabled: false,
      noThink: true,
      voice: true,
      nested: { signal: this._turn.signal },
      approvalOverride: 'never',
      autoTitle: false,
      send: typeof send === 'function' ? send : () => {},
    };
  }

  static titleFor(content) {
    const text = String(content || '').replace(/\s+/g, ' ').trim();
    const clipped = text.length > WakeConversations.TITLE_MAX ? text.slice(0, WakeConversations.TITLE_MAX - 1) + '…' : text;
    return WakeConversations.TITLE_PREFIX + clipped;
  }

  static _prior(store, convId) {
    return OnDemandService.transcriptOf(store, convId).filter((m) => !m.error).map((m) => ({ role: m.role, content: m.content }));
  }

  static _exists(store, conversationId) {
    try {
      return !!store.getConversation(conversationId);
    } catch (_) {
      return false;
    }
  }
}

module.exports = WakeConversations;
