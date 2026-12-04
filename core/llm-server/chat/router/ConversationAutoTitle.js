const ChatModeRegistry = require('../ChatModeRegistry');
const ConversationTitle = require('./ConversationTitle');

class ConversationAutoTitle {
  constructor({ chatStore, titles, modeRegistry = ChatModeRegistry.shared, logger = console }) {
    this._store = chatStore;
    this._titles = titles;
    this._modes = modeRegistry;
    this._logger = logger;
    this._decided = new Set();
    this._pending = new Map();
  }

  afterTurn(turn) {
    try {
      const conversationId = turn && turn.conversationId;
      if (!conversationId || this._decided.has(conversationId)) return null;
      if (!this._isFirstExchange(conversationId)) return null;
      this._decided.add(conversationId);
      const conversation = this._store.getConversation(conversationId);
      if (!this._wantsTitle(conversation, turn.titleAtStart)) return null;
      return this._start(conversation);
    } catch (error) {
      this._warn(error);
      return null;
    }
  }

  generate(conversationId) {
    if (this._pending.has(conversationId)) return this._pending.get(conversationId);
    if (this._decided.has(conversationId)) return Promise.resolve(this._currentTitle(conversationId));
    this._decided.add(conversationId);
    return this._track(conversationId, this._titles.generate(conversationId));
  }

  _isFirstExchange(conversationId) {
    const replies = this._store.listMessages(conversationId)
      .filter((message) => message.role === 'assistant' && message.content && !message.error);
    return replies.length === 1;
  }

  _wantsTitle(conversation, titleAtStart) {
    if (!conversation || conversation.hidden) return false;
    if (typeof titleAtStart === 'string' && conversation.title !== titleAtStart) return false;
    const descriptor = conversation.mode ? this._modes.get(conversation.mode) : null;
    const modeNamedIt = !!(descriptor && descriptor.keepsTitle === true) && conversation.title !== ConversationTitle.PLACEHOLDER;
    return !modeNamedIt;
  }

  _start(conversation) {
    return this._track(conversation.id, this._titles.retitle(conversation));
  }

  _track(conversationId, job) {
    const promise = Promise.resolve(job)
      .catch((error) => { this._warn(error); return { success: false }; })
      .finally(() => { this._pending.delete(conversationId); });
    this._pending.set(conversationId, promise);
    return promise;
  }

  _currentTitle(conversationId) {
    const conversation = this._store.getConversation(conversationId);
    return conversation ? { success: true, title: conversation.title } : { success: false };
  }

  _warn(error) {
    try { this._logger.warn('[chat] conversation title failed:', (error && error.message) || error); } catch (_) {}
  }
}

module.exports = ConversationAutoTitle;
