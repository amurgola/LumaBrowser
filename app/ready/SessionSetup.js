const ChromeIdentity = require('../../core/browser/ChromeIdentity');
const DnsResolver = require('../../core/shell/DnsResolver');
const PermissionManager = require('../../core/browser/PermissionManager');
const NativeNotificationGate = require('../../core/browser/notifications/NativeNotificationGate');
const NotificationDaemonProbe = require('../../core/browser/notifications/NotificationDaemonProbe');
const InternalBearerInjector = require('./InternalBearerInjector');
const LumaPages = require('../../core/browser/LumaPages');

class SessionSetup {
  static MAIN_PARTITION = 'persist:main';

  constructor(ctx, { log = console } = {}) {
    this._ctx = ctx;
    this._s = ctx.services;
    this._log = log;
    this._bearer = new InternalBearerInjector({ apiSecurity: ctx.services.apiSecurity, port: ctx.apiPort });
  }

  applyPolicies() {
    const { session } = this._ctx.electron;
    ChromeIdentity.applyToSession(session.defaultSession);
    this._applyDnsProvider();
    this._installPermissions(session);
    this._gateNativeNotifications();
  }

  hookSessions() {
    const { session } = this._ctx.electron;
    this._ctx.app.on('session-created', (sess) => this._onSessionCreated(sess));
    if (this._s.httpAuthPrompts) this._s.httpAuthPrompts.listen(this._ctx.app);
    this._bearer.attach(session.defaultSession);
    this._bearer.attach(session.fromPartition(SessionSetup.MAIN_PARTITION));
    this._serveLumaPages(session.fromPartition(SessionSetup.MAIN_PARTITION));
    this._offerLocalModel(session.fromPartition(SessionSetup.MAIN_PARTITION));
    this._relayPushNotifications();
    this._offerWebPush(session.fromPartition(SessionSetup.MAIN_PARTITION));
    this._attachShimBridge(session.defaultSession);
    this._attachShimBridge(session.fromPartition(SessionSetup.MAIN_PARTITION));
  }

  _attachShimBridge(sess) {
    const bridge = this._s.chromeExtensionService && this._s.chromeExtensionService.bridge;
    if (bridge) bridge.attach(sess);
  }

  _applyDnsProvider() {
    const provider = this._s.db.get('core.network.dnsProvider', 'default');
    if (provider !== 'default') DnsResolver.applyProvider(provider);
  }

  _installPermissions(session) {
    const permissions = new PermissionManager({
      db: this._s.db,
      getMainWindow: () => this._ctx.mainWindow,
      windowForTab: (tabId) => (this._ctx.tabViewManager ? this._ctx.tabViewManager.windowOfTab(tabId) : null),
      resolveTab: (wc) => (this._ctx.tabViewManager ? this._ctx.tabViewManager.tabForWebContents(wc) : null),
      tabShowing: (origin) => (this._ctx.tabViewManager ? this._ctx.tabViewManager.tabShowingOrigin(origin) : null),
    });
    PermissionManager.install(permissions);
    permissions.attachSession(session.defaultSession);
    permissions.attachSession(session.fromPartition(SessionSetup.MAIN_PARTITION));
  }

  _gateNativeNotifications() {
    NativeNotificationGate.install(new NativeNotificationGate({ probe: new NotificationDaemonProbe({ log: this._log }) }))
      .start(this._ctx.electron);
  }

  _onSessionCreated(sess) {
    const chromeExtensions = this._s.chromeExtensionService;
    const persistent = typeof sess.isPersistent !== 'function' || sess.isPersistent();
    if (persistent) this._attachShimBridge(sess);
    if (persistent && chromeExtensions.ready) {
      chromeExtensions.loadAllEnabled(sess).catch((err) => this._log.error('[chrome-ext] loadAllEnabled failed', err));
    }
    if (this._s.adblockerService.ready) this._s.adblockerService.applyToSession(sess);
    this._bearer.attach(sess);
    this._serveLumaPages(sess);
    this._offerLocalModel(sess);
    this._offerWebPush(sess);
  }

  _offerWebPush(sess) {
    if (this._s.webPushService) this._s.webPushService.attachSession(sess);
  }

  _relayPushNotifications() {
    if (!this._s.webPushService) return;
    this._s.webPushService.on('notification', ({ session, scope, notification }) => {
      if (this._ctx.tabViewManager) this._ctx.tabViewManager.relayWorkerNotification(session, scope, notification);
    });
  }

  _offerLocalModel(sess) {
    if (this._s.promptApiService) this._s.promptApiService.attachSession(sess);
  }

  _serveLumaPages(sess) {
    const net = this._ctx.electron.net;
    if (!net || typeof net.fetch !== 'function') return;
    LumaPages.attach(sess, (fileUrl) => net.fetch(fileUrl));
  }
}

module.exports = SessionSetup;
