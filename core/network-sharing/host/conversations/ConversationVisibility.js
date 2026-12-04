class ConversationVisibility {
  static CONTINUABLE_MODES = new Set(['chat', 'agent-chat']);
  static NOT_FOUND = 'Conversation not found.';
  static CONTINUE_ON_HOST = 'This conversation runs in a mode that only works on the host computer. Continue it there.';

  static isVisible(conversation) {
    return !!(conversation && !conversation.hidden);
  }

  static canContinue(conversation) {
    return ConversationVisibility.isVisible(conversation) && ConversationVisibility.CONTINUABLE_MODES.has(conversation.mode || 'chat');
  }

  static isContinuableMode(mode) {
    return ConversationVisibility.CONTINUABLE_MODES.has(mode || 'chat');
  }

  static listOptions(opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const options = { includeArchived: o.includeArchived === true, includeBackground: o.includeBackground === true, includeHidden: false };
    if (Number.isInteger(o.limit) && o.limit > 0) options.limit = o.limit;
    if (Number.isInteger(o.offset) && o.offset >= 0) options.offset = o.offset;
    return options;
  }

  static conversationOfMessage(store, messageId) {
    const message = messageId ? store.getMessage(String(messageId)) : null;
    const conversation = message ? store.getConversation(message.conversationId) : null;
    return ConversationVisibility.isVisible(conversation) ? conversation : null;
  }
}

module.exports = ConversationVisibility;
