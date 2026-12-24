const ContributionRegistry = require('../../shared/registry/ContributionRegistry');

class ChatModeRegistry extends ContributionRegistry {
  static ERROR_PREFIX = 'registerMode';
  static ENTRY_NOUN = 'descriptor';
  static RESERVED_ID = 'chat';

  constructor() {
    super();
    this._listeners = new Set();
  }

  onChange(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _changed() {
    for (const listener of Array.from(this._listeners)) {
      try { listener(); } catch (_) {}
    }
  }

  notifyConversationDeleted(meta) {
    try {
      const mode = meta && meta.mode ? this.get(meta.mode) : null;
      if (mode && typeof mode.onConversationDeleted === 'function') {
        Promise.resolve(mode.onConversationDeleted({ conversationId: meta.conversationId, meta })).catch(() => {});
      }
    } catch (_) {}
  }

  _validate(_descriptor, id) {
    if (id === ChatModeRegistry.RESERVED_ID) throw new Error('registerMode: "chat" is reserved for the built-in mode');
  }

  static allowsChoices(descriptor) {
    return !(descriptor && descriptor.choices === false);
  }

  _toListed(mode) {
    return {
      id: mode.id,
      label: mode.label || mode.id,
      description: mode.description || '',
      icon: mode.icon || '',
      requirements: Array.isArray(mode.requirements) ? mode.requirements.slice() : [],
      setupSchema: mode.setupSchema || null,
      hasBuildTurn: typeof mode.buildTurn === 'function',
      agent: mode.agent === true,
      choices: mode.choices !== false,
      launcher: mode.launcher === 'sidebar' ? 'sidebar' : 'landing',
      badge: mode.badge == null ? '' : String(mode.badge),
      group: typeof mode.group === 'string' ? mode.group : '',
      hidden: mode.hidden === true,
      chatUiUrl: mode.chatUiUrl || null,
      chatUiModule: mode.chatUiModule === true,
    };
  }

  static shared = new ChatModeRegistry();
}

module.exports = ChatModeRegistry;
