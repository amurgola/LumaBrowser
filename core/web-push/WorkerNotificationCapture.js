const path = require('path');
const EventEmitter = require('events');
const NativeNotificationGate = require('../browser/notifications/NativeNotificationGate');

class WorkerNotificationCapture extends EventEmitter {
  static PRELOAD = path.join(__dirname, 'web-push-worker-preload.js');
  static CHANNEL = 'web-push:worker-notification';
  static NOTIFICATION_EVENT = 'notification';
  static WEB_SCOPE = /^https?:\/\//i;
  static WEB_MATCHES = ['http://*/*', 'https://*/*'];

  constructor({ log = console } = {}) {
    super();
    this._log = log;
    this._sessions = new WeakSet();
    this._wired = new WeakSet();
  }

  attach(session) {
    if (!session || this._sessions.has(session) || !session.serviceWorkers || typeof session.registerPreloadScript !== 'function') return;
    this._sessions.add(session);
    try {
      session.registerPreloadScript({ type: 'service-worker', filePath: WorkerNotificationCapture.PRELOAD, matches: WorkerNotificationCapture.WEB_MATCHES });
    } catch (err) {
      this._log.warn('[web-push] service worker preload not registered:', err && err.message);
      return;
    }
    session.serviceWorkers.on('running-status-changed', (details) => this._onStatus(session, details));
  }

  _onStatus(session, details) {
    const worker = WorkerNotificationCapture._workerOf(session, details);
    if (!worker || !worker.ipc || this._wired.has(worker)) return;
    if (!WorkerNotificationCapture.WEB_SCOPE.test(String(worker.scope || ''))) return;
    this._wired.add(worker);
    worker.ipc.on(WorkerNotificationCapture.CHANNEL, (_event, notification) => this._onReport(session, worker.scope, notification));
    if (typeof worker.ipc.handle === 'function') {
      worker.ipc.handle(NativeNotificationGate.AVAILABLE_CHANNEL, () => NativeNotificationGate.available());
    }
  }

  _onReport(session, scope, notification) {
    if (!notification || typeof notification !== 'object') return;
    this.emit(WorkerNotificationCapture.NOTIFICATION_EVENT, { session, scope, notification });
  }

  static _workerOf(session, details) {
    try {
      return session.serviceWorkers.getWorkerFromVersionID(details.versionId) || null;
    } catch (_) {
      return null;
    }
  }
}

module.exports = WorkerNotificationCapture;
