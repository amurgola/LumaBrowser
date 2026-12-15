const PermissionManager = require('../PermissionManager');

class TabNotificationRelay {
  constructor({ registry, channel, emitter }) {
    this._registry = registry;
    this._channel = channel;
    this._emitter = emitter;
  }

  relay(senderWebContents, notificationData) {
    const tabId = this._registry.findIdByWebContents(senderWebContents);
    if (tabId === null) return;
    this._channel.send('notification-intercepted', { tabId, notificationData });
    this._emitToListeners(tabId, notificationData);
  }

  relayFromWorker(session, scope, notification) {
    const origin = TabNotificationRelay._originOf(scope);
    const entry = origin && this._tabShowing(session, origin);
    if (!entry || !TabNotificationRelay._mayNotify(entry, origin)) return;
    const notificationData = { ...notification, source: new URL(origin).hostname, url: entry.url || scope };
    this._channel.send('notification-intercepted', { tabId: entry.id, notificationData });
    this._emitToListeners(entry.id, notificationData);
  }

  _tabShowing(session, origin) {
    return this._registry.showingOrigin(origin).find((entry) => entry.webContents && entry.webContents.session === session) || null;
  }

  static _mayNotify(entry, origin) {
    const permissions = PermissionManager.current();
    return !permissions || permissions.check(entry.webContents, 'notifications', origin) === true;
  }

  static _originOf(url) {
    try {
      const origin = new URL(String(url || '')).origin;
      return origin && origin !== 'null' ? origin : null;
    } catch (_) {
      return null;
    }
  }

  _emitToListeners(tabId, notificationData) {
    try {
      this._emitter.emit('notification', { tabId, notificationData, tab: TabNotificationRelay._tabSummary(this._registry.get(tabId)) });
    } catch (_) {}
  }

  static _tabSummary(entry) {
    if (!entry) return null;
    return {
      id: entry.id,
      partition: entry.partition || null,
      title: entry.title || '',
      url: entry.url || '',
      keepAlive: !!entry.keepAlive,
      hidden: !!entry.hidden,
    };
  }
}

module.exports = TabNotificationRelay;
