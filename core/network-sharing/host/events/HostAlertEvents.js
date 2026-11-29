class HostAlertEvents {
  static KINDS = {
    NOTIFICATION: 'notification',
    HUB_ALERT: 'hub.alert',
    HUB_ITEM: 'hub.item',
    APPROVAL: 'approval',
    APP: 'app',
    WATCH: 'watch',
    CHAT_REPLY: 'chat.reply',
  };

  static DASHBOARD_PATH = '/dashboard-ui/';
  static CHAT_PATH = '/';
  static CONVERSATION_PARAM = 'conversation';
  static HUB_EXTENSION_ID = 'personal-hub';
  static APPROVAL_TITLE = 'An agent is waiting for your approval';
  static APPROVAL_TAIL = 'Answer it on the host.';
  static REPLY_TITLE = 'Reply ready';
  static RELAYED_ELSEWHERE_TITLES = new Set(['LumaBrowser needs your approval', 'LumaBrowser needs you']);
  static HUB_ALERT_PREFIX = 'Hub: ';
  static PAGE_WATCH_TITLE = 'Page Monitors';

  static intercepted(notification) {
    if (!notification) return null;
    const title = notification.title || notification.tabTitle || notification.source;
    if (!title && !notification.body) return null;
    return { kind: HostAlertEvents.KINDS.NOTIFICATION, title: title || 'Notification', body: notification.body || '', path: HostAlertEvents.DASHBOARD_PATH };
  }

  static hubEvent(extensionId, type, payload, lookupThread = () => null) {
    if (extensionId !== HostAlertEvents.HUB_EXTENSION_ID || !payload) return null;
    if (type === 'connection.alert') return HostAlertEvents._hubAlert(payload.title, payload.message);
    if (type === 'board.error') return HostAlertEvents._hubAlert(`Task sync failed: ${payload.title || 'a task'}`, payload.message);
    if (type === 'thread.changed' && payload.reason === 'pushed') return HostAlertEvents._pushedItem(lookupThread(payload.threadId));
    return null;
  }

  static approval(question) {
    const detail = String((question && question.detail) || '').trim();
    return { kind: HostAlertEvents.KINDS.APPROVAL, title: HostAlertEvents.APPROVAL_TITLE, body: `${detail} ${HostAlertEvents.APPROVAL_TAIL}`.trim(), path: HostAlertEvents.CHAT_PATH };
  }

  static desktopNotification({ title, subtitle, body } = {}) {
    const heading = String(title || '').trim();
    if (!heading && !body) return null;
    if (HostAlertEvents.RELAYED_ELSEWHERE_TITLES.has(heading) || heading.startsWith(HostAlertEvents.HUB_ALERT_PREFIX)) return null;
    if (heading === HostAlertEvents.PAGE_WATCH_TITLE) {
      return { kind: HostAlertEvents.KINDS.WATCH, title: body || heading, body: subtitle || '', path: HostAlertEvents.CHAT_PATH };
    }
    const text = [subtitle, body].filter(Boolean).join(' ');
    return { kind: HostAlertEvents.KINDS.APP, title: heading || 'LumaBrowser', body: text, path: HostAlertEvents.CHAT_PATH };
  }

  static chatReply({ conversationId, content, owner }) {
    if (!conversationId || !owner) return null;
    const path = `${HostAlertEvents.CHAT_PATH}?${HostAlertEvents.CONVERSATION_PARAM}=${encodeURIComponent(conversationId)}`;
    return { kind: HostAlertEvents.KINDS.CHAT_REPLY, title: HostAlertEvents.REPLY_TITLE, body: content || '', path, owner };
  }

  static _hubAlert(title, message) {
    if (!title) return null;
    return { kind: HostAlertEvents.KINDS.HUB_ALERT, title, body: message || '', path: HostAlertEvents.DASHBOARD_PATH };
  }

  static _pushedItem(found) {
    if (!found || !found.thread) return null;
    const latest = Array.isArray(found.notifications) && found.notifications[0] ? found.notifications[0] : {};
    const title = latest.title || found.thread.title;
    if (!title) return null;
    return { kind: HostAlertEvents.KINDS.HUB_ITEM, title, body: latest.body || '', path: HostAlertEvents.DASHBOARD_PATH };
  }
}

module.exports = HostAlertEvents;
