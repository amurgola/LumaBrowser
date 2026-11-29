const DashboardEventBroadcast = require('../../../shell/extensions/DashboardEventBroadcast');
const DesktopNotificationTap = require('../../../shell/DesktopNotificationTap');
const HostAlertEvents = require('./HostAlertEvents');

class HostAlertSources {
  static INTERCEPTOR_ID = 'notification-interceptor';

  constructor({ publish, listenDashboard = (fn) => DashboardEventBroadcast.listen(fn), listenDesktop = (fn) => DesktopNotificationTap.listen(fn) }) {
    this._publish = publish;
    this._listenDashboard = listenDashboard;
    this._listenDesktop = listenDesktop;
    this._detachers = [];
    this._extensions = null;
  }

  attach({ extensionManager = null, chatRouter = null } = {}) {
    this.detach();
    this._extensions = extensionManager;
    this._attachInterceptor();
    this._attachDashboardEvents();
    this._attachApprovals(chatRouter);
    this._attachDesktopNotifications();
  }

  detach() {
    for (const detach of this._detachers.splice(0)) {
      try { detach(); } catch (_) {}
    }
  }

  _attachInterceptor() {
    const api = this._extensionApi(HostAlertSources.INTERCEPTOR_ID);
    if (!api || typeof api.onIngest !== 'function') return;
    this._keep(api.onIngest(({ notification }) => this._emit(HostAlertEvents.intercepted(notification))));
  }

  _attachDashboardEvents() {
    this._keep(this._listenDashboard((extensionId, message) => {
      if (!message) return;
      this._emit(HostAlertEvents.hubEvent(extensionId, message.type, message.payload, (threadId) => this._hubThread(threadId)));
    }));
  }

  _attachApprovals(chatRouter) {
    if (!chatRouter || typeof chatRouter.addApprovalPresenter !== 'function') return;
    this._keep(chatRouter.addApprovalPresenter({
      request: (question) => {
        this._emit(HostAlertEvents.approval(question));
        return false;
      },
      clear: () => {},
    }));
  }

  _attachDesktopNotifications() {
    this._keep(this._listenDesktop((notice) => this._emit(HostAlertEvents.desktopNotification(notice))));
  }

  _hubThread(threadId) {
    const api = this._extensionApi(HostAlertEvents.HUB_EXTENSION_ID);
    try {
      return api && typeof api.getThread === 'function' ? api.getThread(threadId) : null;
    } catch (_) {
      return null;
    }
  }

  _extensionApi(id) {
    const manager = this._extensions;
    if (!manager || typeof manager.getExtension !== 'function') return null;
    const ext = manager.getExtension(id);
    return (ext && ext.api) || null;
  }

  _emit(fields) {
    if (!fields) return;
    try { this._publish(fields); } catch (_) {}
  }

  _keep(detach) {
    if (typeof detach === 'function') this._detachers.push(detach);
  }
}

module.exports = HostAlertSources;
