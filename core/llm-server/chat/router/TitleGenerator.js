const ThinkingOff = require('../../../llm-service/ThinkingOff');
const CollectedCompletion = require('./CollectedCompletion');
const ConversationTitle = require('./ConversationTitle');

class TitleGenerator {
  static TIMEOUT_MS = 30000;
  static TEMPERATURE = 0.3;
  static EXCERPT_CHARS = 600;

  constructor({ chatStore, chooseModel, dispatch }) {
    this._store = chatStore;
    this._chooseModel = chooseModel;
    this._collected = new CollectedCompletion(dispatch);
  }

  async generate(conversationId) {
    const conv = this._store.getConversation(conversationId);
    if (!conv || TitleGenerator._modeNamedItself(conv)) return { success: false };
    return this.retitle(conv);
  }

  async retitle(conv) {
    const exchange = this._firstExchange(conv.id);
    if (!exchange) return { success: false };
    const modelRef = this._chooseModel(conv);
    if (!modelRef) return { success: false };
    try {
      const subject = ConversationTitle.clean(await this._ask(modelRef, conv.id, exchange));
      if (!subject) return { success: false };
      const title = ConversationTitle.forAgent(subject, this._agentName(conv.id));
      this._store.renameConversation(conv.id, title);
      return { success: true, title };
    } catch (_) {
      return { success: false };
    }
  }

  _agentName(conversationId) {
    try {
      const data = (this._store.getMeta(conversationId) || {}).data || {};
      return typeof data.agentName === 'string' ? data.agentName.trim() : '';
    } catch (_) {
      return '';
    }
  }

  static _modeNamedItself(conv) {
    return !!(conv.mode && conv.mode !== 'chat' && conv.title && conv.title !== ConversationTitle.PLACEHOLDER);
  }

  _firstExchange(conversationId) {
    const messages = this._store.listMessages(conversationId);
    const user = messages.find((m) => m.role === 'user' && m.content);
    if (!user) return null;
    const assistant = messages.find((m) => m.role === 'assistant' && m.content);
    return { user: user.content, assistant: (assistant && assistant.content) || '' };
  }

  _ask(modelRef, conversationId, exchange) {
    const { extra, messages } = ThinkingOff.resolve(modelRef, [{ role: 'user', content: TitleGenerator._prompt(exchange) }]);
    return this._collected.run({
      modelRef,
      messages,
      temperature: TitleGenerator.TEMPERATURE,
      extra: { ...(extra || {}), trace: { conversationId, callType: 'title' } },
      timeoutMs: TitleGenerator.TIMEOUT_MS,
      timeoutMessage: 'title timeout',
    });
  }

  static _prompt(exchange) {
    return 'Write a 3 to 6 word title for this conversation. '
      + 'Reply with ONLY the title - no quotes, no punctuation, no preamble.\n\n'
      + 'User: ' + exchange.user.slice(0, TitleGenerator.EXCERPT_CHARS) + '\n'
      + 'Assistant: ' + exchange.assistant.slice(0, TitleGenerator.EXCERPT_CHARS);
  }
}

module.exports = TitleGenerator;
