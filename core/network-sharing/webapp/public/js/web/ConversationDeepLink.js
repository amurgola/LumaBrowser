export default class ConversationDeepLink {
  static PARAM = 'conversation';

  static take(win) {
    const location = win && win.location;
    if (!location || !location.href) return null;
    const url = new URL(location.href);
    const id = (url.searchParams.get(ConversationDeepLink.PARAM) || '').trim();
    if (!id) return null;
    url.searchParams.delete(ConversationDeepLink.PARAM);
    const history = win.history;
    if (history && typeof history.replaceState === 'function') history.replaceState(null, '', url.pathname + url.search + url.hash);
    return id;
  }

  static async open(chatMode, id) {
    if (!id || !chatMode || typeof chatMode.openConversation !== 'function') return false;
    try {
      await chatMode.openConversation(id);
      return true;
    } catch (_) {
      return false;
    }
  }
}
