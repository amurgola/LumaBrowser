class RemoteConversationPolicy {
  static NOT_REMOTE = 'This is not available from a remote device.';
  static TARGET = { NONE: 'none', CONVERSATION: 'conversation', MESSAGE: 'message', ARTIFACT: 'artifact' };

  static METHODS = {
    list: { arity: 1, target: 'none' },
    search: { arity: 2, target: 'none' },
    create: { arity: 1, target: 'none' },
    get: { arity: 1, target: 'conversation' },
    messages: { arity: 1, target: 'conversation' },
    rename: { arity: 2, target: 'conversation' },
    delete: { arity: 1, target: 'conversation' },
    archive: { arity: 2, target: 'conversation' },
    pin: { arity: 2, target: 'conversation' },
    autotitle: { arity: 1, target: 'conversation' },
    setTools: { arity: 2, target: 'conversation' },
    setReasoningEffort: { arity: 2, target: 'conversation' },
    clearMessages: { arity: 1, target: 'conversation' },
    artifacts: { arity: 1, target: 'conversation' },
    'meta.get': { arity: 1, target: 'conversation' },
    'meta.set': { arity: 2, target: 'conversation' },
    variants: { arity: 1, target: 'message' },
    setVariant: { arity: 1, target: 'message' },
    updateMessage: { arity: 2, target: 'message' },
    deleteMessage: { arity: 1, target: 'message' },
    'artifact.delete': { arity: 1, target: 'artifact' },
  };

  static decide(method) {
    const name = String(method || '');
    const entry = Object.prototype.hasOwnProperty.call(RemoteConversationPolicy.METHODS, name) ? RemoteConversationPolicy.METHODS[name] : null;
    if (!entry) return { allowed: false, reason: RemoteConversationPolicy.NOT_REMOTE };
    return { allowed: true, arity: entry.arity, target: entry.target };
  }
}

module.exports = RemoteConversationPolicy;
