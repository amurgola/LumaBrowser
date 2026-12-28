class BuilderMeta {
  static MODE = 'site-extension-builder';

  static read(chatStore, conversationId) {
    if (!chatStore || !conversationId || typeof chatStore.getMeta !== 'function') return {};
    try {
      return BuilderMeta.dataOf(chatStore.getMeta(conversationId));
    } catch (_) {
      return {};
    }
  }

  static dataOf(meta) {
    const data = meta && meta.data;
    return data && typeof data === 'object' ? { ...data } : {};
  }

  static write(chatStore, conversationId, data) {
    chatStore.setMeta(conversationId, { mode: BuilderMeta.MODE, data });
  }
}

module.exports = BuilderMeta;
