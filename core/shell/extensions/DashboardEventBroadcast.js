class DashboardEventBroadcast {
  static SUFFIX = '.dashboard.event';
  static _listeners = new Set();

  static channel(extensionId) {
    return `ext.${extensionId}${DashboardEventBroadcast.SUFFIX}`;
  }

  static listen(listener) {
    if (typeof listener !== 'function') return () => {};
    DashboardEventBroadcast._listeners.add(listener);
    return () => DashboardEventBroadcast._listeners.delete(listener);
  }

  static send(extensionId, type, payload) {
    const channel = DashboardEventBroadcast.channel(extensionId);
    const message = { type, payload: payload === undefined ? null : payload };
    DashboardEventBroadcast._tellListeners(extensionId, message);
    try {
      const { webContents } = require('electron');
      for (const wc of webContents.getAllWebContents()) DashboardEventBroadcast._sendTo(wc, channel, message);
    } catch (_) {}
  }

  static _tellListeners(extensionId, message) {
    for (const listener of DashboardEventBroadcast._listeners) {
      try { listener(extensionId, message); } catch (_) {}
    }
  }

  static _sendTo(wc, channel, message) {
    if (!wc || wc.isDestroyed()) return;
    try { wc.send(channel, message); } catch (_) {}
  }
}

module.exports = DashboardEventBroadcast;
