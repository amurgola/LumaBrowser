export default class LiteHistoryList {
  static rows(conversations, activeId) {
    return conversations.map((conv) => ({
      key: conv.id,
      id: conv.id,
      title: conv.title || 'New chat',
      time: LiteHistoryList._time(conv.updatedAt),
      active: conv.id === activeId,
    }));
  }

  static _time(updatedAt) {
    return updatedAt ? new Date(updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
  }
}
