class DesktopNotificationTap {
  static _listeners = new Set();
  static _installed = new WeakSet();

  static install(Notification) {
    const proto = Notification && Notification.prototype;
    if (!proto || typeof proto.show !== 'function' || DesktopNotificationTap._installed.has(proto)) return false;
    const original = proto.show;
    proto.show = function showAndTell(...args) {
      const result = original.apply(this, args);
      DesktopNotificationTap._tell(this);
      return result;
    };
    DesktopNotificationTap._installed.add(proto);
    return true;
  }

  static listen(listener) {
    if (typeof listener !== 'function') return () => {};
    DesktopNotificationTap._listeners.add(listener);
    return () => DesktopNotificationTap._listeners.delete(listener);
  }

  static _tell(notification) {
    const notice = DesktopNotificationTap._read(notification);
    for (const listener of DesktopNotificationTap._listeners) {
      try { listener(notice); } catch (_) {}
    }
  }

  static _read(notification) {
    const text = (name) => {
      try {
        const value = notification[name];
        return typeof value === 'string' ? value : '';
      } catch (_) {
        return '';
      }
    };
    return { title: text('title'), subtitle: text('subtitle'), body: text('body') };
  }
}

module.exports = DesktopNotificationTap;
